import { useState, useEffect, useRef } from 'react'
import {
  Alert,
  App,
  Button,
  Card,
  Input,
  InputNumber,
  Select,
  Space,
  Typography,
  Steps
} from 'antd'
import { invoke } from '@tauri-apps/api/core'
import { tauriApi } from '../api/tauriApi'
import { useAppStore, type PlanTool as Tool, type AssistantPlan as Plan } from '../store/app.store'
import { useTaskStore } from '../store/task.store'
import { projectAction, recentProjects } from './Projects'

const label = (t: Tool) =>
  t.plugin + ' ' + t.version + ' · ' + t.description + ' (' + t.method + ')'
export default function Assistant() {
  const { message } = App.useApp()
  const [prefs] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem('cb.model') || '{}')
      if (
        typeof data?.base === 'string' &&
        typeof data.model === 'string' &&
        Number.isInteger(data.timeout)
      )
        return data
    } catch (error) {
      console.warn('本地模型偏好不可用', error)
    }
    return {}
  })
  const [base, setBase] = useState<string>(prefs.base ?? '')
  const [model, setModel] = useState<string>(prefs.model ?? '')
  const [timeout, setTimeoutValue] = useState<number>(prefs.timeout ?? 120)
  const [key, setKey] = useState('')
  const [models, setModels] = useState<string[]>([])
  const files = useAppStore((s) => s.assistantFiles)
  const [text, setText] = useState('')
  const [answer, setAnswer] = useState('')
  const [busy, setBusy] = useState(false)
  const [tools, setTools] = useState<Tool[]>([])
  const [plan, setPlan] = useState<Plan>()
  const [projects, setProjects] = useState<string[]>([])
  const [project, setProject] = useState<string>()
  const [id, setId] = useState('')
  const task = useTaskStore((s) => s.tasks.find((t) => t.id === id))
  const enabled = useAppStore((s) => s.aiEnabled)
  const review = useAppStore((s) => s.reviewPlan)
  const serial = useRef(0)
  useEffect(() => {
    serial.current++
    setBusy(false)
    setPlan(undefined)
  }, [files])
  useEffect(() => {
    if (!review || !enabled) return
    useAppStore.setState({ reviewPlan: undefined })
    const request = ++serial.current
    setProject(review.project)
    setBusy(true)
    void invoke<Tool[]>('assistant_tools')
      .then((available) => {
        if (request !== serial.current) return
        setTools(available)
        setPlan({ ...review, run: crypto.randomUUID() })
      })
      .catch((e) => message.error(String(e)))
      .finally(() => {
        if (request === serial.current) setBusy(false)
      })
  }, [review, enabled, message])
  useEffect(() => {
    if (!enabled) {
      setKey('')
      setPlan(undefined)
      serial.current++
      setBusy(false)
      return
    }
    void projectAction<string[]>('list')
      .then((folders) => {
        const recent = recentProjects()
        setProjects([...new Set([...folders, ...recent.filter((path) => /[\\/]/.test(path))])])
      })
      .catch((e) => message.error(String(e)))
  }, [enabled, message])
  if (!enabled) return <Alert message="本地 AI 已关闭" />
  async function ask(mode: 'models' | 'chat' | 'plan' | 'probe') {
    if (!base.trim()) return message.info('请填写本机 API 地址')
    const request = ++serial.current
    setBusy(true)
    setPlan(undefined)
    setAnswer('')
    try {
      let system: string | undefined
      if (mode === 'probe') {
        system =
          '仅输出 JSON。steps 是操作编号数组，sources 是每步输入编号数组。0 表示输入文件，1 表示第一步输出。操作 0 将 Markdown 转为 Word，操作 1 将 PDF 转为 Markdown。'
      }
      let available: Tool[] = []
      if (mode === 'plan') {
        available = await invoke<Tool[]>('assistant_tools')
        if (!available.length) throw Error('当前没有已启用的插件声明 AI 操作')
        if (!files.length) throw Error('请选择任务输入文件')
        system =
          '你是本地任务规划器。仅返回 JSON 对象，格式 {"steps":[3],"sources":[[0]]}（仅示意）。steps 是整数数组，元素不能是对象，必须填写下表对应的操作 ID，不能用执行顺序代替 ID，最多16步。sources 是各步的输入编号数组组成的二维数组，0 表示全部选中文件，1 表示第1步生成的文件，依此类推。只能引用更早的步骤。检查每步输入格式，多个来源按升序列出，仅 files 操作允许多个来源。无法完成则返回空数组。文件类型：' +
          files.map((f) => f.split('.').pop()).join(',') +
          '。可用操作：' +
          JSON.stringify(
            available.map(({ input, output, description }, id) => ({
              id,
              input,
              output,
              description
            }))
          )
      }
      if (request !== serial.current) return
      const result = await invoke<string | string[]>('local_ai', {
        queryData: {
          base,
          key,
          model,
          timeout,
          system,
          prompt:
            mode === 'models'
              ? undefined
              : mode === 'probe'
                ? '把一个 PDF 转为 Word，返回步骤和输入来源。'
                : text
        }
      })
      if (request !== serial.current) return
      try {
        localStorage.setItem('cb.model', JSON.stringify({ base, model, timeout }))
      } catch {
        message.warning('连接设置仅在本次会话生效')
      }
      if (Array.isArray(result)) {
        setModels(result)
        message.success('连接成功，发现 ' + result.length + ' 个模型')
        return
      }
      if (mode === 'chat') {
        setAnswer(result)
        return
      }
      const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(result.trim())
      const { steps, sources } = JSON.parse(fenced?.[1] ?? result) as {
        steps: unknown
        sources?: unknown
      }
      if (mode === 'probe') {
        if (JSON.stringify(steps) !== '[1,0]' || JSON.stringify(sources) !== '[[0],[1]]')
          throw Error('模型返回的操作顺序或输入来源不正确')
        message.success('结构化计划可用，未调用插件')
        return
      }
      if (
        !Array.isArray(steps) ||
        !steps.length ||
        steps.length > 16 ||
        !steps.every((n) => Number.isInteger(n) && available[n])
      )
        throw Error('模型未给出可执行的计划')
      if (
        sources !== undefined &&
        (!Array.isArray(sources) ||
          sources.length !== steps.length ||
          !sources.every(
            (refs, i) =>
              Array.isArray(refs) &&
              refs.length &&
              refs.length <= i + 1 &&
              refs.every(
                (ref, j) =>
                  Number.isInteger(ref) && ref >= 0 && ref <= i && (!j || refs[j - 1] < ref)
              )
          ))
      )
        throw Error('计划的输入引用无效')
      setTools(available)
      setPlan({
        inputs: files,
        sources: sources ?? steps.map((_, i) => [i]),
        tools: steps.map((n) => available[n]),
        project,
        run: crypto.randomUUID()
      })
    } catch (e) {
      if (request === serial.current) message.error(String(e))
    } finally {
      if (request === serial.current) setBusy(false)
    }
  }
  async function approve() {
    if (!plan) return
    setBusy(true)
    try {
      const parent = await invoke<string>('assistant_start', { plan })
      setId(parent)
      setPlan(undefined)
    } catch (e) {
      message.error(String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Title level={3}>本地 AI</Typography.Title>
      <Card title="模型连接" size="small">
        <Space wrap>
          <Input
            aria-label="本机 API"
            placeholder="本机 API 地址，含 /v1"
            value={base}
            onChange={(e) => {
              setBase(e.target.value)
              setKey('')
              setModels([])
            }}
            disabled={busy}
          />
          <Input.Password
            autoComplete="off"
            placeholder="会话密钥（可选）"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            disabled={busy}
          />
          <Button disabled={busy} onClick={() => void ask('models')}>
            测试连接
          </Button>
          {models.length ? (
            <Select
              style={{ width: 240 }}
              options={models.map((value) => ({ value }))}
              value={model || undefined}
              onChange={setModel}
              placeholder="选择模型"
            />
          ) : (
            <Input placeholder="模型 ID" value={model} onChange={(e) => setModel(e.target.value)} />
          )}
          <Button
            title="使用示例任务，不读取文件或运行插件"
            disabled={busy || !model}
            onClick={() => void ask('probe')}
          >
            测试计划生成
          </Button>
          <InputNumber
            aria-label="超时秒数"
            suffix="秒"
            min={1}
            max={600}
            value={timeout}
            onChange={(v) => v && setTimeoutValue(v)}
          />
        </Space>
      </Card>
      <Input.TextArea
        disabled={busy}
        rows={4}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setPlan(undefined)
        }}
        placeholder="输入问题，或描述要处理的文件和期望结果"
      />
      <Space wrap>
        <Button
          disabled={busy}
          onClick={() =>
            void tauriApi.dialog
              .openSelection({ directory: false, multiple: true })
              .then((paths) => {
                useAppStore.setState({ assistantFiles: paths })
                setPlan(undefined)
              })
              .catch((e) => message.error(String(e)))
          }
        >
          选择文件 ({files.length})
        </Button>
        <Select
          disabled={busy}
          allowClear
          value={project}
          onChange={(v) => {
            setProject(v)
            setPlan(undefined)
          }}
          style={{ width: 170 }}
          options={projects.map((value) => ({ value }))}
          placeholder="默认输出目录"
        />
        <Button disabled={busy || !text} onClick={() => void ask('chat')}>
          对话
        </Button>
        <Button type="primary" disabled={busy || !text} onClick={() => void ask('plan')}>
          生成执行计划
        </Button>
        {busy && !plan && (
          <Button
            onClick={() => {
              serial.current++
              setBusy(false)
            }}
          >
            停止等待
          </Button>
        )}
      </Space>
      <Typography.Text type="secondary">
        模型只接收任务描述、文件类型和可用操作。批准后插件才会读取文件，结果另存。
      </Typography.Text>
      {answer && (
        <Typography.Paragraph style={{ whiteSpace: 'pre-wrap' }}>{answer}</Typography.Paragraph>
      )}
      {plan && (
        <Card title="审核执行计划 · 仅新建文件，不覆盖或删除">
          {plan.inputs.map((p) => (
            <div key={p}>读取 · {p}</div>
          ))}
          <Steps
            direction="vertical"
            items={plan.tools.map((tool, i) => ({
              title: (
                <Space wrap>
                  <Select
                    mode="multiple"
                    style={{ minWidth: 160 }}
                    disabled={busy}
                    value={plan.sources[i]}
                    options={Array.from({ length: i + 1 }, (_, n) => ({
                      value: n,
                      label: n ? '步骤 ' + n : '选中文件'
                    }))}
                    onChange={(refs: number[]) =>
                      setPlan({
                        ...plan,
                        sources: plan.sources.map((prev, j) =>
                          j === i ? [...refs].sort((a, b) => a - b) : prev
                        )
                      })
                    }
                  />
                  <Select
                    style={{ minWidth: 300 }}
                    disabled={busy}
                    value={label(tool)}
                    options={tools.map((t) => ({ value: label(t) }))}
                    onChange={(v) =>
                      setPlan({
                        ...plan,
                        tools: plan.tools.map((t, j) =>
                          i === j ? tools.find((a) => label(a) === v)! : t
                        )
                      })
                    }
                  />
                </Space>
              ),
              description:
                '新建 ' +
                (plan.project
                  ? (/[\\/]/.test(plan.project) ? '' : 'Projects/') + plan.project + '/'
                  : '') +
                'Outputs/' +
                plan.run +
                '-' +
                (i + 1) +
                '.' +
                tool.output
            }))}
          />
          <Space>
            <Button type="primary" disabled={busy} onClick={() => void approve()}>
              批准并执行
            </Button>
            <Button disabled={busy} onClick={() => setPlan(undefined)}>
              取消计划
            </Button>
          </Space>
        </Card>
      )}
      {id && (
        <Space wrap>
          <span>
            {task?.detail} {typeof task?.progress === 'number' && task.progress + '%'}{' '}
            {task?.error ?? task?.status}
          </span>
          <Button onClick={() => useAppStore.getState().setCurrentPage('tasks')}>
            查看任务与结果
          </Button>
          {task && ['queued', 'running'].includes(task.status) && (
            <Button
              danger
              onClick={() =>
                void tauriApi.hostTasks.cancel(id).catch((e) => message.error(String(e)))
              }
            >
              停止执行
            </Button>
          )}
        </Space>
      )}
    </Space>
  )
}
