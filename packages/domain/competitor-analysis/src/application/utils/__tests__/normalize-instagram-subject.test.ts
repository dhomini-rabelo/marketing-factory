import { describe, expect, it } from 'vitest'
import { normalizeInstagramSubject } from '@domain/competitor-analysis/application/utils/normalize-instagram-subject'

describe('normalizeInstagramSubject', () => {
  it('trims, lowercases and keeps a single space between words', () => {
    const subject = '  Ata  EM\tPortuguês\nno Celular '

    const normalized = normalizeInstagramSubject(subject)

    expect(normalized).toBe('ata em português no celular')
  })
})
