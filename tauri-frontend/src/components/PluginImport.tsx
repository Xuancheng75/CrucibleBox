import { invoke } from '@tauri-apps/api/core'
import { useState } from 'react'
import { App, Modal, Button, Checkbox, Space, Typography } from 'antd'
import { FolderOpenOutlined, UploadOutlined } from '@ant-design/icons'
import { usePluginStore } from '../store/plugin.store'
import { tauriApi } from '../api/tauriApi'

const { Text } = Typography

type BundleRow = {
  id: string
  version: string
  name: string
  skip: boolean
  error?: string
  path?: string
}
interface PluginImportProps {
  open: boolean
  onClose: () => void
  initial?: { path: string; rows: BundleRow[] }
}
export async function previewCollection(path: string) {
  const rows = await invoke<BundleRow[]>('collection_import', { path, selected: null })
  return { path, rows }
}

export default function PluginImport({ open, onClose, initial }: PluginImportProps) {
  const { message } = App.useApp()
  const enqueueInstalls = usePluginStore((s) => s.enqueueInstalls)
  const [importing, setImporting] = useState(false)

  const [collection, setCollection] = useState(initial)
  const [selected, setSelected] = useState<string[]>([])
  const close = () => {
    setCollection(undefined)
    setSelected([])
    onClose()
  }
  async function select(source: 'zip' | 'directory') {
    setImporting(true)
    try {
      const paths =
        source === 'zip'
          ? await tauriApi.dialog.openFiles()
          : [await tauriApi.dialog.openDirectory('plugins')].filter((p): p is string => !!p)
      if (!paths.length) return
      if (
        source === 'zip' &&
        paths.length === 1 &&
        (await tauriApi.plugin.importKind(paths[0])) === 'collection'
      ) {
        setCollection(await previewCollection(paths[0]))
        return
      }
      if (paths.length === 1) {
        if (!(await usePluginStore.getState().installPlugin(source, paths[0]))) {
          message.error('插件导入失败：' + (usePluginStore.getState().error ?? '请检查插件包'))
          return
        }
      } else enqueueInstalls(paths.map((path) => ({ source, path })))
      close()
    } catch (e) {
      message.error('导入失败：' + (e instanceof Error ? e.message : String(e)))
    } finally {
      setImporting(false)
    }
  }
  async function importCollection() {
    if (!collection) return
    setImporting(true)
    try {
      const rows = await invoke<BundleRow[]>('collection_import', {
        path: collection.path,
        selected
      })
      for (const row of rows) if (row.error) message.error(row.name + ' · ' + row.error)
      const queue = rows.flatMap((r) =>
        r.path
          ? [
              {
                path: r.path,
                source: 'zip' as const,
                marketplaceSourceId: 0,
                title: '安装 ' + r.name
              }
            ]
          : []
      )
      if (queue.length) {
        enqueueInstalls(queue)
        close()
      }
    } catch (e) {
      message.error(String(e))
    } finally {
      setImporting(false)
    }
  }
  const available =
    collection?.rows.filter((row) => !row.error && !row.skip).map((row) => row.id) ?? []
  return (
    <Modal
      title={collection ? '选择插件' : '导入插件'}
      open={open}
      onCancel={close}
      closable={!importing}
      maskClosable={!importing}
      keyboard={!importing}
      footer={null}
      width={420}
      centered
    >
      <div style={{ padding: '8px 0', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {!collection && (
          <>
            <Button
              block
              icon={<UploadOutlined />}
              loading={importing}
              onClick={() => void select('zip')}
            >
              选择插件包或官方合集
            </Button>
            <Button
              block
              icon={<FolderOpenOutlined />}
              disabled={importing}
              onClick={() => void select('directory')}
            >
              选择插件目录
            </Button>
            <Text type="secondary">可多选独立 ZIP，官方合集请单独选择。</Text>
          </>
        )}
        {collection && (
          <Space direction="vertical">
            {!!available.length && (
              <Checkbox
                checked={selected.length === available.length}
                indeterminate={!!selected.length && selected.length < available.length}
                onChange={(e) => setSelected(e.target.checked ? available : [])}
                disabled={importing}
              >
                全选可安装项
              </Checkbox>
            )}
            {collection.rows.map((row) => (
              <Checkbox
                key={row.id}
                disabled={row.skip || !!row.error || importing}
                checked={selected.includes(row.id)}
                onChange={(e) =>
                  setSelected(
                    e.target.checked
                      ? [...selected, row.id]
                      : selected.filter((id) => id !== row.id)
                  )
                }
              >
                {row.name} {row.version} {row.skip ? '已安装相同或更新版本' : row.error}
              </Checkbox>
            ))}
            <Button
              type="primary"
              disabled={!selected.length}
              loading={importing}
              onClick={() => void importCollection()}
            >
              逐项确认安装 ({selected.length})
            </Button>
          </Space>
        )}
      </div>
    </Modal>
  )
}
