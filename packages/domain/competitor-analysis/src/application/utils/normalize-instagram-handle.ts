export function normalizeInstagramHandle(handle: string): string {
  return handle.trim().replace(/^@+/, '').toLowerCase()
}
