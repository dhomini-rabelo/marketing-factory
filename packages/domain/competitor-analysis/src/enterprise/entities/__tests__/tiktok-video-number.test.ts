import { describe, expect, it } from 'vitest'
import { readTiktokVideoNumber } from '@domain/competitor-analysis/enterprise/entities/tiktok-video-number'

const VIDEO_NUMBER = '7720299344687205655'
const VIDEO_ADDRESS = `https://www.tiktok.com/@tldv.io/video/${VIDEO_NUMBER}`

describe('readTiktokVideoNumber', () => {
  it.each([
    ['the full video link', VIDEO_ADDRESS],
    ['a link with a query', `${VIDEO_ADDRESS}?lang=pt-BR`],
    ['a link ending in a slash', `${VIDEO_ADDRESS}/`],
    ['a photo link', `https://www.tiktok.com/@tldv.io/photo/${VIDEO_NUMBER}`],
  ])('reads the number as text from %s', (_case, url) => {
    expect(readTiktokVideoNumber(url)).toBe(VIDEO_NUMBER)
  })

  it.each([
    ['a short link', 'https://vm.tiktok.com/ZMabc/'],
    ['a shared short link', 'https://www.tiktok.com/t/ZTabc/'],
    ['a profile link', 'https://www.tiktok.com/@tldv.io'],
    ['another site', `https://example.com/@tldv.io/video/${VIDEO_NUMBER}`],
  ])('finds no number in %s', (_case, url) => {
    expect(readTiktokVideoNumber(url)).toBeNull()
  })
})
