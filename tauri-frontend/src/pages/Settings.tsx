import { Switch, Segmented } from 'antd'
import { invoke } from '@tauri-apps/api/core'
import Storage from './Storage'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Typography,
  Descriptions,
  Tag,
  Card,
  theme as antdTheme,
  Button,
  App,
  Select,
  Input,
  Space,
  Alert,
  Progress
} from 'antd'
import { SettingOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { Update, type DownloadEvent } from '@tauri-apps/plugin-updater'
import { tauriApi, type NetworkDiagnostic } from '../api/tauriApi'
import { formatUpdateError, retryUpdateCheck, retryUpdateDownload } from '../utils/update-check'
import { useTaskStore } from '../store/task.store'
import { restoreDefaultTheme } from '../features/plugins/runtime/NextThemeController'

const { Title, Text } = Typography

type AppUpdateChannel = 'stable' | 'beta'
type DownloadProxyMode = 'auto' | 'system' | 'manual' | 'direct'

type UpdatePhase =
  'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'not-available' | 'error'

interface UpdateState {
  phase: UpdatePhase
  availableVersion: string | null
  progressPercent: number | null
  message: string | null
}

const UPDATE_CHANNEL_KEY = 'ob-update-channel'
const UPDATE_CHECK_TIMEOUT_MS = 30_000
const UPDATE_CHECK_ATTEMPTS = 3
const UPDATE_CHECK_RETRY_DELAY_MS = 1_000
const UPDATE_DOWNLOAD_TIMEOUT_MS = 5 * 60_000

function loadChannel(): AppUpdateChannel {
  try {
    const saved = localStorage.getItem(UPDATE_CHANNEL_KEY)
    return saved === 'beta' ? 'beta' : 'stable'
  } catch {
    return 'stable'
  }
}

export default function Settings() {
  const [section, setSection] = useState('常规')
  const { message } = App.useApp()
  const [closeToTray, setCloseToTray] = useState<boolean>()
  const [savingCloseMode, setSavingCloseMode] = useState(false)

  useEffect(() => {
    void tauriApi.settings
      .get('closeToTray')
      .then((saved) => setCloseToTray(saved === 'true'))
      .catch((error) => message.error(String(error)))
  }, [message])

  async function saveCloseMode(enabled: boolean) {
    setSavingCloseMode(true)
    try {
      await tauriApi.settings.set('closeToTray', String(enabled))
      setCloseToTray(enabled)
    } catch (error) {
      message.error('未能保存窗口关闭设置：' + String(error))
    } finally {
      setSavingCloseMode(false)
    }
  }
  const { token } = antdTheme.useToken()
  const [portable, setPortable] = useState<boolean>()
  useEffect(() => {
    void invoke<boolean>('portable_mode').then(setPortable)
  }, [])
  const [version, setVersion] = useState('')
  const [platform, setPlatform] = useState('')
  const [updateState, setUpdateState] = useState<UpdateState>({
    phase: 'idle',
    availableVersion: null,
    progressPercent: null,
    message: null
  })
  const [channel, setChannel] = useState<AppUpdateChannel>(loadChannel)
  const [proxyMode, setProxyMode] = useState<DownloadProxyMode>('auto')
  const [proxyUrl, setProxyUrl] = useState('')
  const [proxyError, setProxyError] = useState<string | null>(null)
  const [networkDiagnostic, setNetworkDiagnostic] = useState<NetworkDiagnostic | null>(null)
  const [faultHistory, setFaultHistory] = useState<{ path: string; text: string } | null>(null)
  const [faultError, setFaultError] = useState<string | null>(null)
  const [diagnosingNetwork, setDiagnosingNetwork] = useState(false)
  const [checking, setChecking] = useState(false)
  const [downloading, setDownloading] = useState(false)
  const updateRef = useRef<Update | null>(null)
  const checkInFlightRef = useRef(false)
  const downloadProgressRef = useRef(0)
  const upsertTask = useTaskStore((state) => state.upsertTask)
  const patchTask = useTaskStore((state) => state.patchTask)

  const saveNetwork = async (mode: DownloadProxyMode, url: string) => {
    try {
      await tauriApi.network.setPolicy(mode, url.trim())
      setProxyError(null)
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error)
      setProxyError(message)
      throw error
    }
  }

  const diagnoseNetwork = async () => {
    setDiagnosingNetwork(true)
    setNetworkDiagnostic(null)
    try {
      await saveNetwork(proxyMode, proxyUrl)
      setNetworkDiagnostic(await tauriApi.network.diagnose())
    } catch (error) {
      setNetworkDiagnostic({
        mode: proxyMode,
        route: '配置不可用',
        stages: [
          {
            name: '配置',
            success: false,
            elapsedMs: 0,
            message: error instanceof Error ? error.message : String(error)
          }
        ]
      })
    } finally {
      setDiagnosingNetwork(false)
    }
  }

  const descriptionStyles = {
    label: {
      background: token.colorBgLayout,
      width: 140,
      color: token.colorTextSecondary,
      fontWeight: 500
    },
    content: { background: token.colorBgContainer, color: token.colorText }
  }
  const descriptionItems = [
    { key: 'name', label: '应用名称', children: <Text strong>CrucibleBox</Text> },
    { key: 'version', label: '版本', children: <Tag>{version || '...'}</Tag> },
    { key: 'platform', label: '运行平台', children: <Tag>{platform || '...'}</Tag> },
    {
      key: 'font',
      label: '界面字体',
      children: (
        <span>
          HarmonyOS Sans Fonts · 鸿蒙黑体
          <br />
          <Text type="secondary">Copyright 2021 Huawei Device Co., Ltd.</Text>
        </span>
      )
    }
  ]

  useEffect(() => {
    tauriApi.app
      .getVersion()
      .then(setVersion)
      .catch(() => {})
    tauriApi.app
      .getPlatform()
      .then(setPlatform)
      .catch(() => {})
    tauriApi.settings
      .get('updateChannel')
      .then((saved) => {
        if (saved === 'beta' || saved === 'stable') setChannel(saved)
      })
      .catch(() => {})
    void Promise.all([
      tauriApi.settings.get('downloadProxyMode'),
      tauriApi.settings.get('downloadProxyUrl')
    ]).then(([savedMode, savedUrl]) => {
      if (
        savedMode === 'auto' ||
        savedMode === 'system' ||
        savedMode === 'manual' ||
        savedMode === 'direct'
      ) {
        setProxyMode(savedMode)
      }
      setProxyUrl(savedUrl ?? '')
    })
  }, [])

  useEffect(() => {
    return () => {
      const update = updateRef.current
      updateRef.current = null
      void update?.close().catch(() => {})
    }
  }, [])

  const handleCheck = useCallback(async () => {
    if (checkInFlightRef.current || downloading) return
    checkInFlightRef.current = true
    setChecking(true)
    const previousUpdate = updateRef.current
    updateRef.current = null
    void previousUpdate?.close().catch(() => {})
    setUpdateState({
      phase: 'checking',
      availableVersion: null,
      progressPercent: null,
      message: null
    })
    try {
      await tauriApi.network.setPolicy(proxyMode, proxyUrl.trim())
      setProxyError(null)
      const update = await retryUpdateCheck(
        async () => {
          const metadata = await tauriApi.app.checkUpdate(channel, UPDATE_CHECK_TIMEOUT_MS)
          return metadata ? new Update(metadata) : null
        },
        {
          timeoutMs: UPDATE_CHECK_TIMEOUT_MS,
          maxAttempts: UPDATE_CHECK_ATTEMPTS,
          retryDelayMs: UPDATE_CHECK_RETRY_DELAY_MS
        }
      )
      if (update === null) {
        setUpdateState({
          phase: 'not-available',
          availableVersion: null,
          progressPercent: null,
          message: null
        })
      } else {
        updateRef.current = update
        setUpdateState({
          phase: 'available',
          availableVersion: update.version,
          progressPercent: null,
          message: update.date ? `发布于 ${update.date}` : null
        })
      }
    } catch (e) {
      setUpdateState({
        phase: 'error',
        availableVersion: null,
        progressPercent: null,
        message: formatUpdateError(e)
      })
    } finally {
      checkInFlightRef.current = false
      setChecking(false)
    }
  }, [channel, downloading, proxyMode, proxyUrl])

  const handleDownload = useCallback(async () => {
    const update = updateRef.current
    if (!update || downloading) return
    const updateTaskId = `app-update-${Date.now()}-${Math.random().toString(16).slice(2)}`
    setDownloading(true)
    upsertTask({
      id: updateTaskId,
      title: '下载 CrucibleBox 更新',
      detail: `更新通道：${channel === 'beta' ? '测试版' : '稳定版'}`,
      source: 'update',
      status: 'running',
      progress: 0
    })
    downloadProgressRef.current = 0
    let activeUpdate = update
    setUpdateState((current) => ({
      ...current,
      phase: 'downloading',
      progressPercent: 0,
      message: null
    }))
    try {
      await retryUpdateDownload(
        async (attempt) => {
          // A failed native stream cannot always be reused (notably after
          // `error decoding response body`).  Re-fetch the signed manifest
          // before retrying so each attempt owns a fresh response stream.
          if (attempt > 1) {
            await activeUpdate.close().catch(() => {})
            const metadata = await tauriApi.app.checkUpdate(channel, UPDATE_CHECK_TIMEOUT_MS)
            const refreshed = metadata ? new Update(metadata) : null
            if (!refreshed) throw new Error('更新在重试期间已不可用')
            activeUpdate = refreshed
            updateRef.current = refreshed
          }
          let contentLength = 0
          let downloaded = 0
          setUpdateState((current) => ({
            ...current,
            // Keep the last visible byte percentage while retrying.  The
            // native updater restarts a failed stream, so resetting to zero
            // made a healthy retry look like a download regression.
            progressPercent: attempt === 1 ? 0 : current.progressPercent,
            message: attempt === 1 ? null : `网络抖动，正在重试下载（第 ${attempt} 次）…`
          }))
          await activeUpdate.download(
            (event: DownloadEvent) => {
              if (event.event === 'Started') {
                contentLength = event.data.contentLength ?? 0
              } else if (event.event === 'Progress') {
                downloaded += event.data.chunkLength
                const percent =
                  contentLength > 0
                    ? Math.min(100, Math.round((downloaded / contentLength) * 100))
                    : null
                if (percent !== null) {
                  downloadProgressRef.current = Math.max(downloadProgressRef.current, percent)
                  patchTask(updateTaskId, {
                    progress: downloadProgressRef.current,
                    detail: `已下载 ${downloadProgressRef.current}%`
                  })
                }
                setUpdateState((current) => ({
                  ...current,
                  progressPercent:
                    percent === null
                      ? current.progressPercent
                      : Math.max(current.progressPercent ?? 0, downloadProgressRef.current)
                }))
              }
            },
            {
              timeout: UPDATE_DOWNLOAD_TIMEOUT_MS,
              headers: {
                Accept: 'application/octet-stream',
                // Avoid content-encoding transformations that have caused
                // response stream decoding failures on some domestic proxies.
                'Accept-Encoding': 'identity'
              }
            }
          )
        },
        { timeoutMs: UPDATE_DOWNLOAD_TIMEOUT_MS, maxAttempts: 3, retryDelayMs: 1_200 }
      )
      setUpdateState((current) => ({
        ...current,
        phase: 'downloaded',
        progressPercent: 100,
        message: null
      }))
      patchTask(updateTaskId, { status: 'completed', progress: 100, detail: '下载完成' })
    } catch (e) {
      const message = formatUpdateError(e)
      setUpdateState((current) => ({
        ...current,
        phase: 'error',
        message
      }))
      patchTask(updateTaskId, { status: 'failed', error: message, detail: '下载失败' })
    } finally {
      setDownloading(false)
    }
  }, [channel, downloading, patchTask, upsertTask])

  const handleInstall = useCallback(async () => {
    const update = updateRef.current
    if (!update) return
    try {
      await update.install()
    } catch (e) {
      setUpdateState((current) => ({
        ...current,
        phase: 'error',
        message: e instanceof Error ? e.message : String(e)
      }))
    }
  }, [])

  const updateBusy = checking || downloading
  const updateStatus =
    (
      {
        idle: '尚未检查',
        checking: '正在检查更新',
        available: `发现新版本 v${updateState.availableVersion ?? ''}`,
        downloading: '正在下载',
        downloaded: `${updateState.availableVersion ?? '新版本'} 已就绪`,
        'not-available': '当前已是最新版本',
        error: '更新检查失败'
      } satisfies Record<UpdatePhase, string>
    )[updateState.phase] ?? '读取中'

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
        <div
          style={{
            width: 40,
            height: 40,
            borderRadius: token.borderRadius,
            background: token.colorPrimaryBg,
            color: token.colorPrimary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            marginRight: 12
          }}
        >
          <SettingOutlined />
        </div>
        <div>
          <Title level={4} style={{ margin: 0, fontWeight: 600 }}>
            设置
          </Title>
          <Button type="link" onClick={() => void restoreDefaultTheme()}>
            恢复默认主题
          </Button>
        </div>
      </div>

      <Segmented
        value={section}
        onChange={setSection}
        aria-label="设置分类"
        size="large"
        style={{ marginBottom: 12 }}
        options={['常规', '数据与存储', '下载网络', '故障记录']}
      />
      <div hidden={section !== '常规'}>
        <Card
          className="ob-surface-card ob-settings-card"
          title={<span className="ob-card-heading">关闭窗口</span>}
          style={{ marginBottom: 16 }}
        >
          <Space>
            <Switch
              aria-label="关闭主窗口后留在系统托盘"
              checked={closeToTray === true}
              disabled={closeToTray === undefined}
              loading={savingCloseMode}
              onChange={(enabled) => void saveCloseMode(enabled)}
            />
            <Text>关闭主窗口后留在系统托盘</Text>
          </Space>
        </Card>
        <Card
          className="ob-surface-card ob-settings-card"
          data-card-variant="1"
          title={<span className="ob-card-heading">应用信息</span>}
          style={{
            border: `1px solid ${token.colorBorder}`,
            borderRadius: token.borderRadius,
            boxShadow: 'none'
          }}
          styles={{ body: { padding: 24 } }}
        >
          <Descriptions
            column={1}
            bordered
            size="small"
            styles={descriptionStyles}
            items={descriptionItems}
          />
        </Card>
        {portable === false && (
          <Card
            className="ob-surface-card ob-settings-card"
            data-card-variant="3"
            title={<span className="ob-card-heading">应用更新</span>}
            style={{
              marginTop: 16,
              border: `1px solid ${token.colorBorder}`,
              borderRadius: token.borderRadius,
              boxShadow: 'none'
            }}
            styles={{ body: { padding: 24 } }}
          >
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Space wrap>
                <Text>更新通道</Text>
                <Select<AppUpdateChannel>
                  aria-label="更新通道"
                  className="ob-update-channel-select"
                  value={channel}
                  disabled={updateBusy}
                  options={[
                    { value: 'stable', label: '稳定版' },
                    { value: 'beta', label: '测试版' }
                  ]}
                  onChange={(next) => {
                    setChannel(next)
                    void tauriApi.settings.set('updateChannel', next).catch(() => {})
                    try {
                      localStorage.setItem(UPDATE_CHANNEL_KEY, next)
                    } catch {
                      // localStorage 不可用时静默降级
                    }
                  }}
                />
                <Tag color={updateState.phase === 'error' ? 'error' : 'blue'}>{updateStatus}</Tag>
              </Space>

              {updateState.phase === 'available' && (
                <Alert
                  type="success"
                  showIcon
                  icon={<CheckCircleOutlined />}
                  message={`发现新版本 v${updateState.availableVersion ?? ''}`}
                  description={updateState.message ?? '可下载并安装到最新版本。'}
                />
              )}
              {updateState.message && updateState.phase === 'error' && (
                <Alert type="error" message={updateState.message} />
              )}
              {updateState.phase === 'downloading' && (
                <Progress percent={Math.round(updateState.progressPercent ?? 0)} />
              )}

              <Space wrap>
                <Button loading={checking} disabled={updateBusy} onClick={() => void handleCheck()}>
                  检查更新
                </Button>
                {updateState.phase === 'available' && (
                  <Button
                    type="primary"
                    loading={downloading}
                    onClick={() => void handleDownload()}
                  >
                    下载更新
                  </Button>
                )}
                {updateState.phase === 'downloaded' && (
                  <Button type="primary" danger onClick={() => void handleInstall()}>
                    重启并安装
                  </Button>
                )}
              </Space>
            </Space>
          </Card>
        )}
      </div>
      <div hidden={section !== '数据与存储'}>
        <Storage portable={portable} />
      </div>
      <div hidden={section !== '下载网络'}>
        <Card
          className="ob-surface-card ob-settings-card"
          data-card-variant="2"
          title={<span className="ob-card-heading">下载网络</span>}
          style={{
            marginTop: 16,
            border: `1px solid ${token.colorBorder}`,
            borderRadius: token.borderRadius,
            boxShadow: 'none'
          }}
          styles={{ body: { padding: 24 } }}
        >
          <Space direction="vertical" size="middle" style={{ width: '100%' }}>
            <Text type="secondary">
              此设置统一用于工具箱更新和插件市场。自动模式优先采用手动地址，否则跟随系统代理。
            </Text>
            <Space wrap align="start">
              <Select<DownloadProxyMode>
                aria-label="下载代理模式"
                value={proxyMode}
                style={{ width: 180 }}
                options={[
                  { value: 'auto', label: '自动（推荐）' },
                  { value: 'system', label: '系统代理' },
                  { value: 'manual', label: '手动代理' },
                  { value: 'direct', label: '直连' }
                ]}
                onChange={(next) => {
                  setProxyMode(next)
                  void saveNetwork(next, proxyUrl).catch(() => {})
                }}
              />
              <Input
                aria-label="手动代理地址"
                value={proxyUrl}
                disabled={proxyMode !== 'manual' && proxyMode !== 'auto'}
                placeholder="http://127.0.0.1:7890 或 socks5://127.0.0.1:7890"
                style={{ width: 320 }}
                onChange={(event) => setProxyUrl(event.target.value)}
                onBlur={() => void saveNetwork(proxyMode, proxyUrl).catch(() => {})}
              />
              <Button loading={diagnosingNetwork} onClick={() => void diagnoseNetwork()}>
                测试当前网络
              </Button>
            </Space>
            {proxyError && (
              <Alert type="error" showIcon message="代理配置未保存" description={proxyError} />
            )}
            {networkDiagnostic && (
              <Alert
                type={
                  networkDiagnostic.stages.every((stage) => stage.success) ? 'success' : 'warning'
                }
                showIcon
                message={`实际路由：${networkDiagnostic.route}`}
                description={
                  <>
                    {networkDiagnostic.fallbackReason && (
                      <div>{networkDiagnostic.fallbackReason}</div>
                    )}
                    {networkDiagnostic.stages.map((stage) => (
                      <div key={stage.name}>
                        {stage.success ? '✓' : '×'} {stage.name} · {stage.elapsedMs}ms ·{' '}
                        {stage.message}
                      </div>
                    ))}
                  </>
                }
              />
            )}
          </Space>
        </Card>
      </div>
      <div hidden={section !== '故障记录'}>
        <Card
          className="ob-surface-card ob-settings-card"
          data-card-variant="4"
          title={<span className="ob-card-heading">本地故障记录</span>}
          style={{ marginTop: 16 }}
        >
          <Space direction="vertical" style={{ width: '100%' }}>
            <Text type="secondary">
              仅记录版本、运行阶段和插件标识，不记录文档内容，也不会自动上传。
            </Text>
            <Space>
              <Button
                onClick={() =>
                  void tauriApi.app
                    .faultHistory()
                    .then((result) => {
                      setFaultHistory(result)
                      setFaultError(null)
                    })
                    .catch((error) => setFaultError(String(error)))
                }
              >
                查看记录
              </Button>
              <Button
                disabled={!faultHistory}
                onClick={() => {
                  if (!faultHistory) return
                  const url = URL.createObjectURL(
                    new Blob([faultHistory.text], { type: 'text/plain;charset=utf-8' })
                  )
                  const anchor = document.createElement('a')
                  anchor.href = url
                  anchor.download = 'CrucibleBox-故障记录.txt'
                  anchor.click()
                  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
                }}
              >
                导出记录
              </Button>
            </Space>
            {faultError && <Alert type="error" message={faultError} />}
            {faultHistory && (
              <>
                <Text type="secondary">保存位置：{faultHistory.path}</Text>
                <pre
                  style={{
                    maxHeight: 240,
                    overflow: 'auto',
                    padding: 12,
                    border: `1px solid ${token.colorBorder}`,
                    whiteSpace: 'pre-wrap'
                  }}
                >
                  {faultHistory.text || '暂无记录'}
                </pre>
              </>
            )}
          </Space>
        </Card>
      </div>
    </div>
  )
}
