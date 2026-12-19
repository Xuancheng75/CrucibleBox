import { lazy, Suspense, useEffect, useState } from 'react'
import { listen } from '@tauri-apps/api/event'
import MainLayout from './layouts/MainLayout'
import { useAppStore } from './store/app.store'
import { usePluginStore } from './store/plugin.store'
import { ThemeProvider } from './components/ThemeProvider'
import { PageErrorBoundary } from './components/PageErrorBoundary'
import PluginDropOverlay from './components/PluginDropOverlay'
import PluginInstallPreviewModal from './components/PluginInstallPreviewModal'
import { useGlobalPluginDrop } from './hooks/useGlobalPluginDrop'
import { PluginLifecycleStatus } from '../../shared/types/plugin.types'
import { APP_PAGE_LOADERS, type AppPage } from './app-pages'
import { tauriApi } from './api/tauriApi'
import { useTaskStore } from './store/task.store'

const PAGE_COMPONENTS: Record<AppPage, React.LazyExoticComponent<React.ComponentType>> = {
  assistant: lazy(APP_PAGE_LOADERS.assistant),
  projects: lazy(APP_PAGE_LOADERS.projects),
  home: lazy(APP_PAGE_LOADERS.home),
  marketplace: lazy(APP_PAGE_LOADERS.marketplace),
  tasks: lazy(APP_PAGE_LOADERS.tasks),
  logs: lazy(APP_PAGE_LOADERS.logs),
  pluginView: lazy(APP_PAGE_LOADERS.pluginView),
  settings: lazy(APP_PAGE_LOADERS.settings)
}

const StartupUpdatePrompt = lazy(() => import('./components/StartupUpdatePrompt'))
const PluginWorkspace = lazy(() => import('./components/PluginView'))

const PAGE_NAMES: Record<AppPage, string> = {
  assistant: '本地 AI',
  projects: '项目',
  home: '主页',
  marketplace: '插件市场',
  tasks: '任务中心',
  logs: '插件日志',
  pluginView: '插件详情',
  settings: '设置'
}

function PageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        display: 'grid',
        minHeight: 180,
        placeItems: 'center',
        color: 'var(--ob-color-text-secondary, #666)',
        fontSize: 13,
        letterSpacing: '0.08em'
      }}
    >
      正在加载界面…
    </div>
  )
}

export default function App() {
  const [appVersion, setAppVersion] = useState('')
  const currentPage = useAppStore((s) => s.currentPage)
  const setCurrentPage = useAppStore((s) => s.setCurrentPage)
  const activePluginId = useAppStore((s) => s.activePluginId)
  const openedPluginIds = useAppStore((s) => s.openedPluginIds)
  const visitedPages = useAppStore((s) => s.visitedPages)
  const plugins = usePluginStore((s) => s.plugins)
  const setActivityTab = useAppStore((s) => s.setActivityTab)
  const setPluginImportOpen = useAppStore((s) => s.setPluginImportOpen)
  // 全窗口拖拽导入（插件包/目录及插件声明的文件类型）+ 全局安装确认弹窗
  const { dragActive, dragTarget } = useGlobalPluginDrop()

  useEffect(() => {
    void tauriApi.app
      .getVersion()
      .then(setAppVersion)
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    let unlisten: (() => void) | undefined
    let active = true
    void tauriApi.events
      .onHostTask((task) => useTaskStore.getState().applyEvent(task))
      .then(async (stop) => {
        if (!active) {
          stop()
          return
        }
        unlisten = stop
        const snapshot = await tauriApi.hostTasks.list()
        if (active) snapshot.forEach((task) => useTaskStore.getState().mergeSnapshot(task))
      })
      .catch((error: unknown) => console.error('[host-tasks] failed to load tasks', error))
    return () => {
      active = false
      unlisten?.()
    }
  }, [])

  useEffect(() => {
    if (currentPage !== 'logs') return
    setCurrentPage('tasks')
    setActivityTab('logs')
  }, [currentPage, setActivityTab, setCurrentPage])

  // 菜单「导入插件」事件（Tauri 2 菜单点击经 tauri://menu 事件下发，payload 为菜单项 id）。
  // 后端菜单尚未定义（1.9.3 后端 lane 并行处理），此处按契约订阅，payload 匹配
  // 'import-plugin' 时打开导入弹窗。
  useEffect(() => {
    let unlisten: (() => void) | undefined
    listen<string>('tauri://menu', (event) => {
      const menuId = event.payload
      if (menuId === 'import-plugin' || menuId === 'plugin-import') {
        setCurrentPage('home')
        setPluginImportOpen(true)
      }
    }).then((fn) => {
      unlisten = fn
    })
    return () => unlisten?.()
  }, [setCurrentPage, setPluginImportOpen])

  useEffect(() => {
    const setPluginStatus = usePluginStore.getState().setPluginStatus
    let unlisten: (() => void) | undefined
    listen<{ pluginId: string; status: string }>('plugin:status-change', (event) => {
      setPluginStatus(event.payload.pluginId, event.payload.status as PluginLifecycleStatus)
    }).then((fn) => {
      unlisten = fn
    })
    return () => unlisten?.()
  }, [])

  useEffect(() => {
    let unlisten: (() => void) | undefined
    listen<{ pluginId: string; title: string; body: string }>('plugin:notification', (event) => {
      try {
        new Notification(event.payload.title, { body: event.payload.body })
      } catch {
        // WebView2 Notification 不可用时静默降级
      }
    }).then((fn) => {
      unlisten = fn
    })
    return () => unlisten?.()
  }, [])

  return (
    <ThemeProvider>
      <MainLayout appVersion={appVersion}>
        {visitedPages
          .filter((page) => page !== 'pluginView' && page !== 'logs')
          .map((page) => {
            const Page = PAGE_COMPONENTS[page]
            return (
              <div key={page} hidden={currentPage !== page} className="cbx-page-instance">
                <Suspense fallback={<PageLoading />}>
                  <PageErrorBoundary pageName={PAGE_NAMES[page]}>
                    <Page />
                  </PageErrorBoundary>
                </Suspense>
              </div>
            )
          })}
        {openedPluginIds
          .flatMap((id) => plugins.filter((plugin) => plugin.id === id && plugin.enabled))
          .map((plugin) => (
            <div
              key={`${plugin.id}:${plugin.version}`}
              hidden={currentPage !== 'pluginView' || activePluginId !== plugin.id}
              className="cbx-page-instance"
            >
              <Suspense fallback={<PageLoading />}>
                <PageErrorBoundary pageName={PAGE_NAMES.pluginView}>
                  <PluginWorkspace pluginId={plugin.id} />
                </PageErrorBoundary>
              </Suspense>
            </div>
          ))}
      </MainLayout>
      <Suspense fallback={null}>
        <StartupUpdatePrompt />
      </Suspense>
      <PluginDropOverlay active={dragActive} target={dragTarget} />
      <PluginInstallPreviewModal />
    </ThemeProvider>
  )
}
