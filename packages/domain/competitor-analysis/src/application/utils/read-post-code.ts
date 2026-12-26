const POST_LINK_PATTERN =
  /^https?:\/\/(?:www\.)?instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:p|reel)\/([A-Za-z0-9_-]+)\/?(?:[?#].*)?$/
const CODE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const VALID_CODE_LENGTHS = [10, 11]
const INSTAGRAM_EPOCH_MILLISECONDS = 1314220021721n
const TIMESTAMP_SHIFT = 23n

export type InstagramPostCode = {
  code: string
  publishedAt: Date
}

export function readPostCode(link: string): InstagramPostCode | null {
  const code = POST_LINK_PATTERN.exec(link.trim())?.[1]
  const isValidCode = code !== undefined && VALID_CODE_LENGTHS.includes(code.length)

  return isValidCode ? { code, publishedAt: readPostCodeDate(code) } : null
}

export function readPostCodeDate(code: string): Date {
  const mediaId = [...code].reduce(
    (id, character) => id * 64n + BigInt(CODE_ALPHABET.indexOf(character)),
    0n,
  )

  return new Date(Number((mediaId >> TIMESTAMP_SHIFT) + INSTAGRAM_EPOCH_MILLISECONDS))
}
