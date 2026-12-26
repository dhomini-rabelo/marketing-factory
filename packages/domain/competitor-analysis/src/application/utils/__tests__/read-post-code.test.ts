import {
  readPostCode,
  readPostCodeDate,
} from '@domain/competitor-analysis/application/utils/read-post-code'
import { describe, expect, it } from 'vitest'

const toDay = (date: Date) => date.toISOString().slice(0, 10)

describe('readPostCode', () => {
  it.each([
    'https://www.instagram.com/p/DgFw8w-xrJD/',
    'https://www.instagram.com/reel/DgFw8w-xrJD/',
    'https://www.instagram.com/alex_prompter/reel/DgFw8w-xrJD/',
    'https://instagram.com/p/DgFw8w-xrJD?igsh=abc',
  ])('should read the same code from %s', (link) => {
    expect(readPostCode(link)?.code).toBe('DgFw8w-xrJD')
  })

  it.each([
    ['DgFw8w-xrJD', '2026-11-23'],
    ['DY5X72kxE-4', '2026-05-28'],
  ])('should calculate the publication date of %s', (code, day) => {
    const postCode = readPostCode(`https://www.instagram.com/p/${code}/`)

    expect(toDay(postCode?.publishedAt as Date)).toBe(day)
    expect(toDay(readPostCodeDate(code))).toBe(day)
  })

  it.each([
    'https://www.instagram.com/p/Dex7_dYBDo4_/',
    'https://www.instagram.com/p/DgFw8w-xr/',
    'https://www.instagram.com/alex_prompter/',
    'https://www.instagram.com/explore/tags/ainotetaker/',
    'https://example.com/p/DgFw8w-xrJD/',
    'DgFw8w-xrJD',
  ])('should refuse %s', (link) => {
    expect(readPostCode(link)).toBeNull()
  })
})
