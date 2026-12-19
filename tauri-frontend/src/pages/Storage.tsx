import { invoke } from '@tauri-apps/api/core'
import { Button, Card, Space, App, Typography } from 'antd'
import { useState } from 'react'

export default function Storage({ portable }: { portable?: boolean }) {
  const [data, setData] = useState<{ path: string; sizes: Record<string, number> }>()
  const [busy, setBusy] = useState(false)
  const { message } = App.useApp()
  async function run(action: string) {
    setBusy(true)
    try {
      const result = await invoke<typeof data>('storage_overview', { action })
      if (result) setData(result)
    } catch (e) {
      message.error(String(e))
    } finally {
      setBusy(false)
    }
  }
  return (
    <Card title="存储" style={{ marginTop: 16 }}>
      <Space direction="vertical">
        {portable === true ? (
          <Typography.Paragraph
            copyable={{ text: 'https://github.com/Xuancheng75/CrucibleBox/releases/latest' }}
          >
            便携版 · 复制发布页地址，下载 Portable，退出后仅替换 EXE 和 App。
          </Typography.Paragraph>
        ) : portable === false ? (
          '安装版'
        ) : null}
        <Space wrap>
          <Button disabled={busy} onClick={() => void run('scan')}>
            {data ? '刷新占用' : '统计占用'}
          </Button>
          <Button disabled={busy} onClick={() => void run('open')}>
            打开数据目录
          </Button>
          {portable && (
            <Button disabled={busy} onClick={() => void run('clean')}>
              清理超过 7 天的市场下载缓存和 Python 字节码
            </Button>
          )}
        </Space>
        {data && (
          <>
            <Typography.Text copyable>{data.path}</Typography.Text>
            {Object.entries(data.sizes).map(([name, value]) => (
              <div key={name}>
                {name} · {(value / 1048576).toFixed(1)} MiB
              </div>
            ))}
          </>
        )}
      </Space>
    </Card>
  )
}
