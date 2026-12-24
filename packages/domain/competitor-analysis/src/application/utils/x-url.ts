const X_HOSTS = ['x.com', 'twitter.com']
const HOST_PREFIX_PATTERN = /^(www|mobile)\./
const POST_PATH_PATTERN = /\/status\/(\d+)(?:\/|$)/
const ALLOWED_PROTOCOLS = ['http:', 'https:']

export function getXPostNumber(url: string): string | null {
  const parsedUrl = parseUrl(url)

  if (!parsedUrl || !X_HOSTS.includes(getHost(parsedUrl))) {
    return null
  }

  return POST_PATH_PATTERN.exec(parsedUrl.pathname)?.[1] ?? null
}

export function toXThirdPartyUrl(url: string): string {
  const postNumber = getXPostNumber(url)

  return postNumber ? `https://x.com/i/status/${postNumber}` : url
}

export function toXReferenceKey(url: string): string {
  const postNumber = getXPostNumber(url)

  if (postNumber) {
    return `post:${postNumber}`
  }

  const parsedUrl = parseUrl(url)

  if (!parsedUrl) {
    return url.trim().toLowerCase()
  }

  const host = getHost(parsedUrl)
  const canonicalHost = X_HOSTS.includes(host) ? X_HOSTS[0] : host
  const path = parsedUrl.pathname.replace(/(?<!\/)\/+$/, '')

  return `${canonicalHost}${path}`.toLowerCase()
}

function getHost(url: URL): string {
  return url.hostname.replace(HOST_PREFIX_PATTERN, '')
}

function parseUrl(url: string): URL | null {
  try {
    const parsedUrl = new URL(url.trim())

    return ALLOWED_PROTOCOLS.includes(parsedUrl.protocol) ? parsedUrl : null
  } catch {
    return null
  }
}
