export function readShortcuts(key: string): string[] {
  try {
    const raw = localStorage.getItem(key)
    const ids: unknown = raw ? JSON.parse(raw) : []
    return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []
  } catch {
    return []
  }
}

export function saveShortcuts(key: string, ids: string[]) {
  try {
    localStorage.setItem(key, JSON.stringify(ids))
  } catch (error) {
    console.warn('本次快捷方式仅在当前窗口生效', error)
  }
}

export function rankShortcuts<T extends { id: string }>(
  plugins: T[],
  pinned: string[],
  recent: string[]
) {
  const order = new Map([...new Set([...pinned, ...recent])].map((id, index) => [id, index]))
  return [...plugins].sort(
    (a, b) => (order.get(a.id) ?? order.size) - (order.get(b.id) ?? order.size)
  )
}
