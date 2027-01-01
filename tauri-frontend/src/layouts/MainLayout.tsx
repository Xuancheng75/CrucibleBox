import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Badge, Button, Layout, theme } from 'antd'
import { ClockCircleOutlined, SearchOutlined } from '@ant-design/icons'
import WorkbenchActions from './WorkbenchActions'
import IconRail from '../components/IconRail'
import CommandPalette from '../components/CommandPalette'
import { useAppStore } from '../store/app.store'
import { useThemeStore } from '../store/theme.store'
import { useTaskStore } from '../store/task.store'
import { pageTransitionDirection, type AppPage } from '../app-pages'

const { Header, Sider, Content } = Layout

const PAGE_META: Record<AppPage, { title: string; hud: string }> = {
  home: { title: '工作台', hud: 'WORKBENCH' },
  marketplace: { title: '插件市场', hud: 'MARKET' },
  tasks: { title: '任务中心', hud: 'TASKS' },
  logs: { title: '插件日志', hud: 'TRACE LOG' },
  settings: { title: '设置', hud: 'SETTINGS' },
  pluginView: { title: '插件页面', hud: 'PLUGIN' }
}

interface MainLayoutProps {
  children: React.ReactNode
  appVersion: string
}

export default function MainLayout({ children, appVersion }: MainLayoutProps) {
  const { token } = theme.useToken()
  const currentPage = useAppStore((state) => state.currentPage)
  const previousPage = useAppStore((state) => state.previousPage)
  const activePluginId = useAppStore((state) => state.activePluginId)
  const setCurrentPage = useAppStore((state) => state.setCurrentPage)
  const themeName = useThemeStore((state) => state.theme.name)
  const themeLayout = useThemeStore((state) => state.theme.design?.layout)
  const pageTransition = useThemeStore((state) => state.theme.design?.motion?.transition ?? 'none')
  const activeTaskCount = useTaskStore(
    (state) =>
      state.tasks.filter((task) =>
        ['queued', 'running', 'paused', 'waiting-user'].includes(task.status)
      ).length
  )
  const [compact, setCompact] = useState(false)
  const navigation = themeLayout?.navigation ?? 'rail'
  const horizontal = navigation === 'top'
  const menu = navigation === 'menu'
  const collapsed = !horizontal && compact
  const railWidth = horizontal
    ? 0
    : collapsed
      ? 56
      : (themeLayout?.sidebarWidth ?? (menu ? 260 : 176))
  const selectedNavigationPage = currentPage === 'pluginView' ? 'home' : currentPage
  const pageMeta = PAGE_META[currentPage] ?? PAGE_META.home
  const pageKey = currentPage === 'pluginView' ? `plugin:${activePluginId}` : currentPage
  const direction = pageTransitionDirection(previousPage, currentPage, navigation)
  const contentRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    document.documentElement.dataset.obPageDirection = direction
    document.documentElement.dataset.obPageTransition = pageTransition
    // Restart only this scroll container's theme animation. Its children and
    // iframe instances stay mounted, and their transforms cannot extend its scroll range.
    for (const animation of contentRef.current!.getAnimations()) {
      animation.currentTime = 0
      animation.play()
    }
  }, [pageKey, direction, pageTransition])
  useEffect(() => {
    document.documentElement.dataset.obThemePage = currentPage
  }, [currentPage])

  return (
    <Layout
      className="ob-app-layout"
      data-ob-theme-page={currentPage}
      data-density={themeLayout?.density ?? 'comfortable'}
      style={{
        height: '100dvh',
        minHeight: 0,
        overflow: 'hidden',
        background: token.colorBgLayout
      }}
    >
      {!horizontal && (
        <Sider
          className="ob-rail-shell"
          width={railWidth}
          collapsedWidth={56}
          style={{
            position: 'fixed',
            transition: 'none',
            left: 0,
            top: 0,
            zIndex: 20,
            height: '100dvh',
            minHeight: 0,
            flexShrink: 0,
            background: token.colorBgLayout,
            overflow: 'hidden'
          }}
        >
          <IconRail
            appVersion={appVersion}
            selectedKey={selectedNavigationPage}
            onChange={setCurrentPage}
            compact={collapsed}
            orientation={navigation}
            onCompactChange={() => setCompact(!collapsed)}
          />
        </Sider>
      )}
      <Layout
        className="ob-app-main-layout"
        style={{
          height: '100dvh',
          minWidth: 0,
          minHeight: 0,
          overflow: 'hidden',
          marginLeft: railWidth
        }}
      >
        {horizontal && (
          <div className="ob-top-navigation">
            <IconRail
              appVersion={appVersion}
              selectedKey={selectedNavigationPage}
              onChange={setCurrentPage}
              compact={false}
              onCompactChange={() => {}}
              orientation="top"
            />
          </div>
        )}
        <Header
          className="ob-app-header"
          style={{
            height: currentPage === 'home' ? 76 : 56,
            minHeight: currentPage === 'home' ? 76 : 56,
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            background: token.colorBgLayout,
            position: 'relative',
            zIndex: 10
          }}
        >
          <div style={{ flex: 1 }}>
            {currentPage === 'home' && <h1 style={{ fontSize: 24, margin: 0 }}>工作台</h1>}
          </div>
          <Button
            type="text"
            icon={<SearchOutlined />}
            aria-keyshortcuts="Control+k"
            onClick={() => useAppStore.getState().setCommandOpen(true)}
          >
            快速搜索 <span className="cbx-key-hint">Ctrl K</span>
          </Button>
          {activeTaskCount > 0 && (
            <Badge count={activeTaskCount} size="small">
              <Button
                type="text"
                icon={<ClockCircleOutlined />}
                aria-label="打开任务中心"
                onClick={() => setCurrentPage('tasks')}
              >
                任务
              </Button>
            </Badge>
          )}
          {currentPage === 'home' ? (
            <WorkbenchActions />
          ) : (
            <span className="cbx-header-theme">
              <span aria-hidden="true" />
              {themeName}
            </span>
          )}
        </Header>
        <div
          className="cbx-page-stage"
          data-page-transition={pageTransition}
          data-page-direction={direction}
        >
          <Content
            ref={contentRef}
            className="ob-main-content"
            aria-label={pageMeta.title}
            data-hud={pageMeta.hud}
            style={{
              minHeight: 0,
              flex: 1,
              padding: currentPage === 'home' ? '8px 24px 24px' : '14px 24px 24px',
              overflow: currentPage === 'home' || currentPage === 'pluginView' ? 'hidden' : 'auto',
              overscrollBehavior: 'contain'
            }}
          >
            <div
              className="ob-main-surface"
              style={{
                height: currentPage === 'home' || currentPage === 'pluginView' ? '100%' : undefined
              }}
            >
              {children}
            </div>
          </Content>
          <div key={pageKey} className="cbx-page-transition" aria-hidden="true">
            <span />
            <span />
          </div>
        </div>
      </Layout>
      <CommandPalette />
    </Layout>
  )
}
