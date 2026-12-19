import { useEffect, useRef, useState } from 'react'
import SendTo from '../components/SendTo'
import { Select, App, Button, Empty, Progress, Space, Tabs, Tag, Typography, theme } from 'antd'
import { CheckCircleOutlined, ClearOutlined, ClockCircleOutlined } from '@ant-design/icons'
import { useTaskStore, type HostTaskStatus } from '../store/task.store'
import { useAppStore, type AssistantPlan } from '../store/app.store'
import { invoke } from '@tauri-apps/api/core'
import { usePluginStore } from '../store/plugin.store'
import PluginLogs, { type PluginLogsHandle } from './PluginLogs'
import { tauriApi } from '../api/tauriApi'
import { cardVariants } from '../theme/card-variant'

const { Title } = Typography

const STATUS_META: Record<HostTaskStatus, { label: string; color: string }> = {
  queued: { label: '等待中', color: 'default' },
  running: { label: '进行中', color: 'processing' },
  paused: { label: '已暂停', color: 'warning' },
  'waiting-user': { label: '等待确认', color: 'gold' },
  completed: { label: '已完成', color: 'success' },
  failed: { label: '失败', color: 'error' },
  cancelled: { label: '已取消', color: 'warning' }
}

export default function TaskCenter() {
  const { token } = theme.useToken()
  const { message } = App.useApp()
  const [cancelling, setCancelling] = useState<Set<string>>(new Set())
  const tasks = useTaskStore((state) => state.tasks)
  const [limit, setLimit] = useState(30)
  const removeTask = (id?: string) =>
    useTaskStore
      .getState()
      .removeTerminal(id)
      .catch((error) => message.error(String(error)))
  const activityTab = useAppStore((state) => state.activityTab)
  const setActivityTab = useAppStore((state) => state.setActivityTab)
  const aiEnabled = useAppStore((s) => s.aiEnabled)
  async function review(id: string) {
    try {
      const plan = await invoke<AssistantPlan>('assistant_review', { id })
      if (!useAppStore.getState().aiEnabled) return
      useAppStore.setState({ assistantFiles: [...plan.inputs], reviewPlan: plan })
      useAppStore.getState().setCurrentPage('assistant')
    } catch (error) {
      message.error(String(error))
    }
  }
  const logsRef = useRef<PluginLogsHandle>(null)
  const plugins = usePluginStore((state) => state.plugins)
  const goToTaskOwner = (owner?: string, source?: string) => {
    if (owner === 'assistant' && useAppStore.getState().aiEnabled) {
      useAppStore.getState().setCurrentPage('assistant')
      return
    }
    if (source === 'marketplace') {
      useAppStore.getState().setCurrentPage('marketplace')
      return
    }
    const plugin = plugins.find((item) => item.id === owner || item.name === owner)
    if (!plugin) {
      message.info('对应工具已移除，请先到插件目录重新安装')
      return
    }
    useAppStore.getState().setActivePluginId(plugin.id)
    useAppStore.getState().setCurrentPage('pluginView')
  }

  useEffect(() => {
    setCancelling((current) => {
      const next = new Set(
        [...current].filter((id) =>
          tasks.some(
            (task) => task.id === id && ['queued', 'running', 'paused'].includes(task.status)
          )
        )
      )
      return next.size === current.size ? current : next
    })
  }, [tasks])

  const cancelTask = async (id: string) => {
    setCancelling((current) => new Set(current).add(id))
    let accepted = false
    try {
      accepted = await tauriApi.hostTasks.cancel(id)
      if (!accepted) {
        const snapshots = await tauriApi.hostTasks.list()
        useTaskStore.getState().mergeSnapshots(snapshots)
        message.info('任务已结束或无法取消，请检查最新状态')
      }
    } catch (error) {
      message.error(error instanceof Error ? error.message : String(error))
    } finally {
      if (!accepted)
        setCancelling((current) => {
          const next = new Set(current)
          next.delete(id)
          return next
        })
    }
  }

  const [status, setStatus] = useState<string>()
  const [owner, setOwner] = useState<string>()
  const [project, setProject] = useState<string>()
  const [projectNames, setProjectNames] = useState<Record<string, string>>({})
  const [details, setDetails] = useState<{ id: string; plan: AssistantPlan }>()
  async function showPlan(id: string) {
    if (details?.id === id) {
      setDetails(undefined)
      return
    }
    try {
      const plan = await invoke<AssistantPlan>('assistant_review', { id })
      setDetails({ id, plan })
    } catch (error) {
      message.error(String(error))
    }
  }
  const visible = tasks.filter(
    (t) =>
      (!status || t.status === status) &&
      (!owner || t.owner === owner) &&
      (!project || t.projectId === project)
  )
  const page = visible.slice(0, limit)
  const variants = cardVariants(page.map((t) => t.id))
  const taskList =
    visible.length === 0 ? (
      <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前没有后台任务" />
    ) : (
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        {page.map((task) => {
          const meta = STATUS_META[task.status]
          return (
            <article
              key={task.id}
              className="ob-task-card ob-surface-card"
              data-card-variant={variants.get(task.id)}
              style={{
                padding: 16,
                border: `1px solid ${token.colorBorder}`,
                borderRadius: token.borderRadius,
                background: token.colorBgContainer
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                {task.status === 'completed' ? (
                  <CheckCircleOutlined style={{ color: token.colorSuccess }} />
                ) : (
                  <ClockCircleOutlined style={{ color: token.colorPrimary }} />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="ob-card-heading" style={{ fontWeight: 600 }}>
                    {task.parentTaskId && (
                      <span title={task.parentTaskId}>
                        ↳ {tasks.find((t) => t.id === task.parentTaskId)?.title} /{' '}
                      </span>
                    )}
                    {task.title}
                  </div>
                  {task.detail && (
                    <div style={{ color: token.colorTextSecondary, fontSize: 12, marginTop: 4 }}>
                      {task.detail}
                    </div>
                  )}
                </div>
                <Tag color={meta.color}>{meta.label}</Tag>
                {task.owner === 'assistant' &&
                  ['completed', 'failed', 'cancelled'].includes(task.status) && (
                    <Button size="small" onClick={() => void showPlan(task.id)}>
                      {details?.id === task.id ? '收起' : '计划详情'}
                    </Button>
                  )}
                {aiEnabled &&
                  task.owner === 'assistant' &&
                  ['completed', 'failed', 'cancelled'].includes(task.status) && (
                    <Button size="small" onClick={() => void review(task.id)}>
                      重新审核并执行
                    </Button>
                  )}
                {['failed', 'paused', 'waiting-user'].includes(task.status) &&
                  (task.source === 'marketplace' ||
                    (task.owner &&
                      plugins.some(
                        (plugin) => plugin.id === task.owner || plugin.name === task.owner
                      ))) && (
                    <Button size="small" onClick={() => goToTaskOwner(task.owner, task.source)}>
                      前往处理
                    </Button>
                  )}
                {['completed', 'failed', 'cancelled'].includes(task.status) && (
                  <Button size="small" onClick={() => removeTask(task.id)}>
                    删除
                  </Button>
                )}
                {['queued', 'running', 'paused'].includes(task.status) &&
                  task.stage !== 'recoverable' &&
                  (task.source === 'marketplace' || (task.source === 'plugin' && !!task.owner)) && (
                    <Button
                      size="small"
                      danger
                      disabled={cancelling.has(task.id)}
                      onClick={() => void cancelTask(task.id)}
                    >
                      {cancelling.has(task.id) ? '正在取消…' : '取消'}
                    </Button>
                  )}
              </div>
              {details?.id === task.id && (
                <div style={{ overflowWrap: 'anywhere' }}>
                  {details.plan.inputs.map((path, i) => (
                    <div key={i}>输入 · {path}</div>
                  ))}
                  <ol>
                    {details.plan.tools.map((tool, i) => (
                      <li key={i}>
                        {tool.plugin} · {tool.description} ·{' '}
                        {details.plan.sources[i]
                          .map((n) => (n ? '步骤 ' + n : '输入文件'))
                          .join('、')}{' '}
                        → {tool.output}
                      </li>
                    ))}
                  </ol>
                </div>
              )}
              {typeof task.progress === 'number' && (
                <Progress
                  percent={Math.max(0, Math.min(100, task.progress))}
                  status={task.status === 'failed' ? 'exception' : undefined}
                  size="small"
                  style={{ marginTop: 12 }}
                />
              )}
              {task.error && (
                <div style={{ color: token.colorError, fontSize: 12, marginTop: 8 }}>
                  {task.error}
                </div>
              )}
              {!!task.resultRefs?.length && (
                <Space wrap style={{ marginTop: 8 }}>
                  {task.resultRefs.map((path) => (
                    <Space key={path}>
                      <SendTo path={path} projectId={task.projectId ?? undefined} />
                      <Button
                        size="small"
                        title={path}
                        onClick={() =>
                          void tauriApi.hostTasks
                            .revealResult(task.id, path)
                            .catch((error: unknown) =>
                              message.error(error instanceof Error ? error.message : String(error))
                            )
                        }
                      >
                        查看结果位置
                      </Button>
                    </Space>
                  ))}
                </Space>
              )}
            </article>
          )
        })}
        {visible.length > limit && (
          <Button onClick={() => setLimit(limit + 30)}>
            显示更多（剩余 {visible.length - limit} 项）
          </Button>
        )}
      </Space>
    )

  return (
    <div className="ob-task-center">
      <div className="ob-page-heading">
        <div>
          <Title level={3} style={{ margin: 0 }}>
            任务中心
          </Title>
        </div>
        <Button
          icon={<ClearOutlined />}
          onClick={() => (activityTab === 'logs' ? logsRef.current?.clear() : removeTask())}
          disabled={
            activityTab === 'tasks' &&
            !tasks.some((task) => ['completed', 'failed', 'cancelled'].includes(task.status))
          }
        >
          {activityTab === 'logs' ? '清空日志' : '清除已结束任务'}
        </Button>
      </div>

      {activityTab === 'tasks' && (
        <Space wrap>
          <Select
            allowClear
            style={{ width: 130 }}
            placeholder="全部状态"
            value={status}
            onChange={(value) => {
              setStatus(value)
              setLimit(30)
            }}
            options={Object.entries(STATUS_META).map(([value, m]) => ({ value, label: m.label }))}
          />
          <Select
            allowClear
            style={{ width: 180 }}
            placeholder="全部来源"
            value={owner}
            onChange={(value) => {
              setOwner(value)
              setLimit(30)
            }}
            options={[...new Set(tasks.flatMap((t) => (t.owner ? [t.owner] : [])))].map(
              (value) => ({
                value,
                label: plugins.find((p) => p.id === value || p.name === value)?.displayName ?? value
              })
            )}
          />
          <Select
            allowClear
            style={{ width: 180 }}
            placeholder="全部项目"
            onOpenChange={(open) => {
              if (open)
                void invoke<Record<string, string>>('project_action', {
                  action: 'names',
                  folder: '',
                  name: '',
                  paths: []
                })
                  .then(setProjectNames)
                  .catch((error) => message.error(String(error)))
            }}
            value={project}
            onChange={(value) => {
              setProject(value)
              setLimit(30)
            }}
            options={[...new Set(tasks.flatMap((t) => (t.projectId ? [t.projectId] : [])))].map(
              (value) => ({ value, label: projectNames[value] ?? value })
            )}
          />
        </Space>
      )}
      <Tabs
        activeKey={activityTab}
        onChange={(key) => setActivityTab(key as 'tasks' | 'logs')}
        items={[
          {
            key: 'tasks',
            label: `任务${tasks.length > 0 ? ` (${tasks.length})` : ''}`,
            children: taskList
          },
          { key: 'logs', label: '运行日志', children: <PluginLogs embedded ref={logsRef} /> }
        ]}
      />
    </div>
  )
}
