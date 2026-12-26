import { describe, expect, it } from 'vitest'
import {
  describeNewsletterFrequency,
  describeNewsletterStatus,
  sortEditions,
} from '@/pages/channel/linkedin/utils/calculos-newsletter'
import { buildNewsletter, buildNewsletterItem } from '@/pages/channel/linkedin/utils/__tests__/linkedin-factory'

describe('linkedin newsletter calculations', () => {
  it('sorts dated editions from newest to oldest, undated last, without changing the input', () => {
    const [undated, older, newer] = buildNewsletterItem().editions
    const input = [undated, older, newer]

    const sorted = sortEditions(input)

    expect(sorted.map((edition) => edition.title)).toEqual(['Edição nova', 'Edição antiga', 'Edição sem data'])
    expect(input).toEqual([undated, older, newer])
  })

  it('describes the newsletter status, including a missing field', () => {
    expect(describeNewsletterStatus(buildNewsletter({ status: 'has' }))).toBe('sim')
    expect(describeNewsletterStatus(buildNewsletter({ status: 'none', items: [] }))).toBe('não')
    expect(describeNewsletterStatus(buildNewsletter({ status: 'not_seen', items: [] }))).toBe('não apareceu')
    expect(describeNewsletterStatus(undefined)).toBe('não coletada')
  })

  it('describes the frequency only when the newsletter exists', () => {
    expect(describeNewsletterFrequency(buildNewsletter({ status: 'none', items: [] }))).toBe('—')
    expect(describeNewsletterFrequency(undefined)).toBe('—')
    expect(describeNewsletterFrequency(buildNewsletter())).toBe('Quinzenal')
    expect(describeNewsletterFrequency(buildNewsletter({ items: [buildNewsletterItem({ frequency: null })] }))).toBe('não aparece')
  })
})
