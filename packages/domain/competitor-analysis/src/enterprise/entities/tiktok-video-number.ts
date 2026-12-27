const VIDEO_ID_TIME_SHIFT = 32n

const VIDEO_ADDRESS =
  /^https?:\/\/(?:[\w-]+\.)*tiktok\.com\/@([^/?#]*)\/(?:video|photo)\/(\d+)\/?(?:[?#]|$)/i

export function readTiktokVideoNumber(url: string): string | null {
  return VIDEO_ADDRESS.exec(url)?.[2] ?? null
}

export function readTiktokVideoAccount(url: string): string | null {
  return VIDEO_ADDRESS.exec(url)?.[1] || null
}

export function readTiktokVideoSeconds(videoId: string): number {
  return Number(BigInt(videoId) >> VIDEO_ID_TIME_SHIFT)
}
