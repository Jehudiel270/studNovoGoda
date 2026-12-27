export function apiStatusMessage(error: unknown) {
  if (!error || typeof error !== 'object') return ''
  const fetchError = error as { data?: unknown, statusMessage?: unknown }
  if (fetchError.data && typeof fetchError.data === 'object') {
    const data = fetchError.data as { statusMessage?: unknown }
    if (typeof data.statusMessage === 'string' && data.statusMessage.trim()) return data.statusMessage
  }
  return typeof fetchError.statusMessage === 'string' ? fetchError.statusMessage : ''
}
