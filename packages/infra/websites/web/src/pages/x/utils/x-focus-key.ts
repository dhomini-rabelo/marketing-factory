const POST_NUMBER_PATTERN = /\/status\/(\d+)(?:[/?#]|$)/

export function getXPostNumber(url: string): string | null {
  return POST_NUMBER_PATTERN.exec(url)?.[1] ?? null
}

export function buildXPostFocusKey(url: string): string {
  return `post:${getXPostNumber(url) ?? url}`
}

export function buildXIndicatorFocusKey(indicatorKey: string): string {
  return `indicator:${indicatorKey}`
}

export function buildXRepliesFocusKey(companyName: string): string {
  return `replies:${companyName}`
}
