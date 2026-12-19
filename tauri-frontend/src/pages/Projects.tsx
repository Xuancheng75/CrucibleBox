import { invoke } from '@tauri-apps/api/core'
import { App, Button, Input, Space, Typography, Select, Card, Tag } from 'antd'
import { useState, useEffect, useCallback } from 'react'
import { tauriApi } from '../api/tauriApi'
import SendTo from '../components/SendTo'
import { useTaskStore } from '../store/task.store'

type Info = {
  relocated: boolean
  project: { id: string; name: string; external: string[] }
  folder: string
  dir: string
  files: string[]
  output?: string
}
export function projectAction<T>(action: string, folder = '', name = '', paths: string[] = []) {
  return invoke<T>('project_action', { action, folder, name, paths })
}
export function recentProjects(): string[] {
  try {
    const recent: unknown = JSON.parse(localStorage.getItem('cb.recent') || '[]')
    if (Array.isArray(recent)) return recent.filter((item) => typeof item === 'string')
  } catch (error) {
    console.warn('最近项目记录不可用', error)
  }
  return []
}

export default function Projects() {
  const { message } = App.useApp()
  const [name, setName] = useState('')
  const [folders, setFolders] = useState<string[]>([])
  const [info, setInfo] = useState<Info>()
  const [busy, setBusy] = useState(false)
  const [recent, setRecent] = useState<string[]>(recentProjects)
  const tasks = useTaskStore((s) => s.tasks)
  const refresh = useCallback(
    () =>
      projectAction<string[]>('list')
        .then(setFolders)
        .catch((e) => message.error(String(e))),
    [message]
  )
  useEffect(() => {
    void refresh()
  }, [refresh])
  function remember(names: string[]) {
    setRecent(names)
    try {
      localStorage.setItem('cb.recent', JSON.stringify(names))
    } catch {
      message.warning('无法保存最近项目列表')
    }
  }
  async function run(action: string, folder = info?.folder ?? '') {
    setBusy(true)
    try {
      if (action === 'browse') {
        const selected = await tauriApi.dialog.openDirectory('projects')
        if (!selected) return
        action = 'open'
        folder = selected
      }
      let paths: string[] = []
      if (action === 'copy' || action === 'link') {
        paths = await tauriApi.dialog.openSelection({ directory: false, multiple: true })
        if (!paths.length) return
      }
      const next = await projectAction<Info>(action, folder, name, paths)
      setInfo(next)
      setName('')
      remember(
        [next.folder, ...recent.filter((n) => n !== next.folder && n !== folder)].slice(0, 10)
      )
      if (action === 'create' || action === 'rename') await refresh()
      if (action === 'rename' || next.relocated) {
        const { mergeSnapshot } = useTaskStore.getState()
        for (const task of await tauriApi.hostTasks.list()) {
          if (task.projectId === next.project.id) mergeSnapshot(task)
        }
      }
    } catch (e) {
      message.error(String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Space direction="vertical" size="middle" style={{ width: '100%' }}>
      <Typography.Title level={3}>项目</Typography.Title>
      <Space wrap>
        <Button disabled={busy} onClick={() => void run('browse')}>
          打开项目目录
        </Button>
        <Select
          style={{ width: 200 }}
          placeholder="打开项目"
          value={info?.folder}
          disabled={busy}
          options={folders.map((value) => ({ value }))}
          onChange={(v) => void run('open', v)}
        />
        <Button onClick={() => void refresh()}>刷新目录</Button>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="项目名称" />
        <Button type="primary" disabled={busy || !name} onClick={() => void run('create', name)}>
          新建
        </Button>
        {info && (
          <Button disabled={busy || !name} onClick={() => void run('rename')}>
            重命名
          </Button>
        )}
      </Space>
      <Space wrap>
        最近打开
        {recent
          .filter((n) => folders.includes(n) || /[\\/]/.test(n))
          .map((n) => (
            <Tag closable key={n} onClose={() => remember(recent.filter((t) => t !== n))}>
              <Button size="small" type="text" disabled={busy} onClick={() => void run('open', n)}>
                {n}
              </Button>
            </Tag>
          ))}
      </Space>
      {info && (
        <Card title={info.project.name}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <Typography.Text copyable>{info.dir}</Typography.Text>
            <Space wrap>
              {Object.entries({
                copy: '复制文件',
                link: '引用外部文件',
                open: '刷新内容',
                export: '导出 ZIP'
              }).map(([key, label]) => (
                <Button key={key} disabled={busy} onClick={() => void run(key)}>
                  {label}
                </Button>
              ))}
            </Space>
            {info.output && <Typography.Text copyable>{info.output}</Typography.Text>}
            {info.files.map((file) => (
              <Space key={file}>
                <SendTo projectId={info.project.id} path={info.dir + '\\' + file} />
                {file}
              </Space>
            ))}
            {info.project.external.map((path) => (
              <Space key={path}>
                <SendTo projectId={info.project.id} path={path} />
                外部引用 · {path}
              </Space>
            ))}
            {tasks
              .filter((t) => t.projectId === info.project.id)
              .map((t) => (
                <div key={t.id}>
                  {t.title} · {t.status}
                </div>
              ))}
          </Space>
        </Card>
      )}
    </Space>
  )
}
