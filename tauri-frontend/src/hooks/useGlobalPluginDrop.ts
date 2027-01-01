import { useEffect, useState } from 'react'
import { getCurrentWebviewWindow } from '@tauri-apps/api/webviewWindow'
import { message } from 'antd'
import { tauriApi } from '../api/tauriApi'
import { previewCollection } from '../components/PluginImport'
import { usePluginStore } from '../store/plugin.store'
import { useAppStore } from '../store/app.store'
import { shouldHandleGlobalFileDrop } from '../utils/plugin-drop'

function canImport() {
  const store = usePluginStore.getState()
  return !(
    store.loading ||
    store.installPreview ||
    store.queueProcessing ||
    store.batchOperationBusy ||
    store.reorderBusy ||
    store.installQueue.length ||
    useAppStore.getState().pluginImportOpen
  )
}

export function useGlobalPluginDrop() {
  const [collection, setCollection] = useState<Awaited<ReturnType<typeof previewCollection>>>()
  const collectionOpen = collection !== undefined
  useEffect(() => {
    if (collectionOpen) return
    let disposed = false
    let checking = false
    let unlisten: (() => void) | undefined

    async function importDrop(paths: string[]) {
      checking = true
      try {
        const kinds = await Promise.all(paths.map((path) => tauriApi.plugin.importKind(path)))
        if (disposed || !canImport()) return

        if (kinds.length === 1 && kinds[0] === 'collection') {
          const preview = await previewCollection(paths[0])
          if (!disposed) setCollection(preview)
          return
        }

        const entries = kinds.flatMap((source, index) =>
          source === 'zip' || source === 'directory' ? [{ path: paths[index], source }] : []
        )
        if (entries.length) usePluginStore.getState().enqueueInstalls(entries)
      } catch (error) {
        if (!disposed) void message.error('无法检查拖入的插件包：' + String(error))
      } finally {
        checking = false
      }
    }

    void getCurrentWebviewWindow()
      .onDragDropEvent(({ payload }) => {
        if (checking || !canImport() || payload.type !== 'drop' || payload.paths.length > 128)
          return
        const { internalPluginDragActive } = usePluginStore.getState()
        if (shouldHandleGlobalFileDrop(internalPluginDragActive, payload.paths))
          void importDrop(payload.paths)
      })
      .then((stop) => {
        if (disposed) stop()
        else unlisten = stop
      })
      .catch((error) => {
        if (!disposed) console.error('无法监听插件包拖放', error)
      })

    return () => {
      disposed = true
      unlisten?.()
    }
  }, [collectionOpen])

  return { collection, closeCollection: () => setCollection(undefined) }
}
