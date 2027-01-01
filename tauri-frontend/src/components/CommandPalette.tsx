import { useEffect, useMemo, useState } from 'react'
import {
  AppstoreOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  SettingOutlined,
  ShopOutlined
} from '@ant-design/icons'
import { message } from 'antd'
import { useAppStore } from '../store/app.store'
import { usePluginStore } from '../store/plugin.store'
import { tauriApi, type UserPluginTag, type PluginCommandContribution } from '../api/tauriApi'
import { rankShortcuts } from '../utils/plugin-shortcuts'
import { searchPlugins } from '../plugin-search'
import SearchDialog, { type SearchResult } from './SearchDialog'

export default function CommandPalette() {
  const open = useAppStore((state) => state.commandOpen)
  const setOpen = useAppStore((state) => state.setCommandOpen)
  const setCurrentPage = useAppStore((state) => state.setCurrentPage)
  const setActivePluginId = useAppStore((state) => state.setActivePluginId)
  const setActivityTab = useAppStore((state) => state.setActivityTab)
  const plugins = usePluginStore((state) => state.plugins)
  const pinned = useAppStore((s) => s.pinned)
  const recent = useAppStore((s) => s.recent)
  const [query, setQuery] = useState('')
  const [userTags, setUserTags] = useState<UserPluginTag[]>([])
  const [pluginCommands, setPluginCommands] = useState<PluginCommandContribution[]>([])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        !(event.metaKey || event.ctrlKey) ||
        event.altKey ||
        event.shiftKey ||
        event.repeat ||
        event.isComposing ||
        document.querySelector('.ant-modal-wrap:not([style*="display: none"])')
      )
        return
      const key = event.key.toLowerCase()
      if (key === 'k') {
        event.preventDefault()
        setOpen(!open)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, setOpen])

  useEffect(() => {
    if (open) setQuery('')
  }, [open])

  useEffect(() => {
    if (!open) return
    let active = true
    void tauriApi.plugin.tags
      .list()
      .then((tags) => {
        if (active) setUserTags(tags)
      })
      .catch(() => {
        if (active) setUserTags([])
      })
    void tauriApi.plugin
      .commandContributions()
      .then((commands) => {
        if (active) setPluginCommands(commands)
      })
      .catch(() => {
        if (active) setPluginCommands([])
      })
    return () => {
      active = false
    }
  }, [open])

  const results = useMemo((): SearchResult[] => {
    if (!open) return []
    const pages = [
      {
        key: 'home',
        label: '工作台',
        icon: <AppstoreOutlined />,
        run: () => setCurrentPage('home')
      },
      {
        key: 'marketplace',
        label: '插件市场',
        icon: <ShopOutlined />,
        run: () => setCurrentPage('marketplace')
      },
      {
        key: 'tasks',
        label: '任务中心',
        icon: <ClockCircleOutlined />,
        run: () => {
          setActivityTab('tasks')
          setCurrentPage('tasks')
        }
      },
      {
        key: 'logs',
        label: '插件日志',
        icon: <FileTextOutlined />,
        run: () => {
          setCurrentPage('tasks')
          setActivityTab('logs')
        }
      },
      {
        key: 'settings',
        label: '设置',
        icon: <SettingOutlined />,
        run: () => setCurrentPage('settings')
      }
    ]
    const needle = query.trim().toLowerCase()
    const enabled = plugins.filter((p) => p.enabled && !p.packageError)
    const shortcuts = rankShortcuts(
      enabled.filter((p) => p.entryRenderer),
      pinned,
      recent
    )
    const found = searchPlugins(shortcuts, query, (p) => ({
      name: p.displayName,
      id: p.id,
      keywords: [
        p.name,
        p.navigationTitle ?? '',
        ...userTags.filter((tag) => tag.pluginIds.includes(p.id)).map((t) => t.name)
      ],
      description: p.description
    }))
    return [
      ...found.map((plugin) => ({
        key: 'plugin-' + plugin.id,
        label: plugin.navigationTitle ?? plugin.displayName,
        kind: pinned.includes(plugin.id)
          ? '已固定'
          : recent.includes(plugin.id)
            ? '最近使用'
            : '插件',
        run: () => {
          setActivePluginId(plugin.id)
          setCurrentPage('pluginView')
        }
      })),
      ...pages
        .filter((page) => !needle || page.label.toLowerCase().includes(needle))
        .map((page) => ({
          ...page,
          key: `page-${page.key}`,
          kind: '页面'
        })),
      ...pluginCommands
        .filter((c) => enabled.some((p) => p.id === c.pluginId))
        .filter(
          (command) =>
            !needle ||
            `${command.title} ${command.keywords.join(' ')}`.toLowerCase().includes(needle)
        )
        .map((command) => ({
          key: `command-${command.pluginId}-${command.id}`,
          label: command.title,
          kind: plugins.find((p) => p.id === command.pluginId)?.displayName ?? '插件命令',
          run: () => {
            void tauriApi.plugin
              .executeCommand(command.pluginId, command.id)
              .catch((error) => message.error(String(error)))
          }
        }))
    ]
  }, [
    open,
    pinned,
    recent,
    query,
    plugins,
    userTags,
    pluginCommands,
    setActivePluginId,
    setActivityTab,
    setCurrentPage
  ])

  return (
    <SearchDialog
      open={open}
      onClose={() => setOpen(false)}
      query={query}
      onQueryChange={setQuery}
      results={results}
      title="快捷搜索"
    />
  )
}
