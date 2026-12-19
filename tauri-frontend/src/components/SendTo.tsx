import { App, Button, Dropdown, type MenuProps } from 'antd'
import { invoke } from '@tauri-apps/api/core'
import { useState } from 'react'
import { tauriApi } from '../api/tauriApi'
import { usePluginStore } from '../store/plugin.store'
import { useAppStore } from '../store/app.store'

const pending = new Map<string, { path: string; projectId?: string }>()
export function deliverPending(pluginId: string) {
  const file = pending.get(pluginId)
  if (file) {
    pending.delete(pluginId)
    window.dispatchEvent(
      new CustomEvent('cruciblebox:plugin-files-dropped', {
        detail: { pluginId, paths: [file.path], projectId: file.projectId }
      })
    )
  }
}
export default function SendTo({ path, projectId }: { path: string; projectId?: string }) {
  const [items, setItems] = useState<MenuProps['items']>([])
  const enabled = useAppStore((s) => s.aiEnabled)
  const { message } = App.useApp()
  async function load() {
    try {
      const ext = path.split('.').pop()?.toLowerCase()
      const plugins = usePluginStore.getState().plugins
      const targets = (await tauriApi.plugin.fileHandlers()).filter(
        (h) => ext && h.extensions.includes(ext)
      )
      const projects = await invoke<string[]>('project_action', {
        action: 'list',
        folder: '',
        name: '',
        paths: []
      })
      setItems([
        ...targets.map((h) => ({
          key: h.pluginId,
          label: plugins.find((p) => p.id === h.pluginId)?.displayName ?? h.pluginId
        })),
        ...(enabled ? [{ key: ':assistant', label: 'AI 助手' }] : []),
        ...(projects.length
          ? [
              {
                key: ':project',
                label: '复制到项目',
                children: projects.map((folder) => ({ key: ':project:' + folder, label: folder }))
              }
            ]
          : [])
      ])
      if (!targets.length && !enabled && !projects.length)
        message.info('没有已启用的插件接收此格式')
    } catch (e) {
      message.error(String(e))
    }
  }
  return (
    <Dropdown
      trigger={['click']}
      onOpenChange={(open) => {
        if (open) void load()
      }}
      menu={{
        items,
        onClick: ({ key }) => {
          const app = useAppStore.getState()
          if (key === ':assistant') {
            if (!app.aiEnabled) return
            useAppStore.setState({ assistantFiles: [path] })
            app.setCurrentPage('assistant')
            return
          }
          if (key.startsWith(':project:')) {
            const folder = key.slice(':project:'.length)
            void invoke('project_action', { action: 'copy', folder, name: '', paths: [path] })
              .then(() => message.success('已复制到 ' + folder))
              .catch((e) => message.error(String(e)))
            return
          }
          pending.set(key, { path, projectId })
          app.setActivePluginId(key)
          app.setCurrentPage('pluginView')
          window.dispatchEvent(new CustomEvent('cb-send-ready', { detail: key }))
        }
      }}
    >
      <Button size="small" title={path}>
        发送到
      </Button>
    </Dropdown>
  )
}
