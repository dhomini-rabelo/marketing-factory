const FIRST_PAGE_LIMIT = 10.5
const CLOSE_LIMIT = 15

export function getPositionToneClassName(position: number | null): string {
  if (position === null) return 'bg-bg text-ink-3'
  if (position <= FIRST_PAGE_LIMIT) return 'bg-support-soft text-support'
  if (position <= CLOSE_LIMIT) return 'bg-brand-soft text-brand-deep'
  return 'bg-bg text-ink-2'
}

export function stripSiteOrigin(url: string): string {
  return url.replace(/^https?:\/\/[^/]+/, '') || '/'
}
