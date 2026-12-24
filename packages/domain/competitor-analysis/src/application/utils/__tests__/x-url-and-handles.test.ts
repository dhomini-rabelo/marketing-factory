import { describe, expect, it } from 'vitest'
import {
  listXCompetitorHandles,
  redactXHandles,
} from '@domain/competitor-analysis/application/utils/x-handles'
import {
  getXPostNumber,
  toXReferenceKey,
  toXThirdPartyUrl,
} from '@domain/competitor-analysis/application/utils/x-url'

describe('getXPostNumber', () => {
  it('reads the number of posts on x.com and twitter.com', () => {
    expect(getXPostNumber('https://x.com/acme/status/123?s=20')).toBe('123')
    expect(getXPostNumber('https://www.twitter.com/i/status/123/photo/1')).toBe('123')
  })

  it('returns null for what is not a post of X', () => {
    expect(getXPostNumber('https://x.com/acme')).toBeNull()
    expect(getXPostNumber('https://example.com/acme/status/123')).toBeNull()
    expect(getXPostNumber('x.com/acme/status/123')).toBeNull()
    expect(getXPostNumber('https://x.com/acme/status/abc')).toBeNull()
  })
})

describe('toXThirdPartyUrl', () => {
  it('removes the handle from post links and keeps the other links', () => {
    expect(toXThirdPartyUrl('https://twitter.com/ana/status/5')).toBe('https://x.com/i/status/5')
    expect(toXThirdPartyUrl('https://x.com/ana')).toBe('https://x.com/ana')
  })
})

describe('toXReferenceKey', () => {
  it('matches posts by number and profiles by address', () => {
    expect(toXReferenceKey('https://x.com/a/status/5')).toBe(
      toXReferenceKey('https://twitter.com/i/status/5'),
    )
    expect(toXReferenceKey('https://twitter.com/Acme/')).toBe(
      toXReferenceKey('https://x.com/acme'),
    )
  })
})

describe('redactXHandles', () => {
  it('hides third party handles, keeping the known ones and e-mails', () => {
    const keptHandles = listXCompetitorHandles([
      { profile: { handle: 'Acme' }, representatives: [{ handle: '@ana' }] },
      { profile: { handle: null }, representatives: [] },
    ])

    expect(redactXHandles('hey @acme, @Ana: @joe_1 josé@acme.com.br (@kim)', keptHandles)).toBe(
      'hey @acme, @Ana: @… josé@acme.com.br (@…)',
    )
  })
})
