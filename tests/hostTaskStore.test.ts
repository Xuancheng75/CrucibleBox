import { beforeEach, describe, expect, it } from 'vitest'
import { useTaskStore } from '../tauri-frontend/src/store/task.store'

describe('host task snapshot projection', () => {
  beforeEach(() => useTaskStore.setState({ tasks: [] }))

  it('keeps active tasks and shows the most recent history first', () => {
    const store = useTaskStore.getState()
    store.mergeSnapshot({
      id: 'active',
      source: 'host',
      status: 'running',
      sequence: 4,
      updatedAt: 1
    })
    store.mergeSnapshots([
      ...Array.from({ length: 205 }, (_, i) => ({
        id: String(i),
        source: 'host' as const,
        status: 'completed' as const,
        updatedAt: 300 - i
      })),
      { id: 'active', source: 'host', status: 'queued', sequence: 2, updatedAt: 0 }
    ])
    const { tasks } = useTaskStore.getState()
    expect(tasks).toHaveLength(201)
    expect(tasks[0].id).toBe('0')
    expect(tasks.at(-1)).toMatchObject({ id: 'active', status: 'running' })
  })

  it('keeps a newer event when the startup snapshot arrives later', () => {
    const store = useTaskStore.getState()
    store.mergeSnapshot({
      id: 'download-1',
      title: '下载插件',
      source: 'marketplace',
      status: 'running',
      progress: 80,
      sequence: 5,
      createdAt: 10,
      updatedAt: 50
    })
    store.mergeSnapshot({
      id: 'download-1',
      title: '下载插件',
      source: 'marketplace',
      status: 'running',
      progress: 20,
      sequence: 3,
      createdAt: 10,
      updatedAt: 30
    })
    expect(useTaskStore.getState().tasks[0]).toMatchObject({
      progress: 80,
      sequence: 5,
      updatedAt: 50
    })
  })
})
