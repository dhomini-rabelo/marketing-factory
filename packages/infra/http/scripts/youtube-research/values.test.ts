import { describe, expect, it } from 'vitest'
import { toCountry, toLanguage } from './values'

describe('toLanguage', () => {
  it.each([
    ['pt', 'pt'],
    ['pt-PT', 'pt'],
    ['en-US', 'en'],
    ['de', 'other'],
    ['zh-Hans', 'other'],
    [null, 'other'],
  ])('reads "%s" as %s', (value, language) => {
    expect(toLanguage(value)).toBe(language)
  })

  it('refuses a value that is not a language code', () => {
    expect(() => toLanguage('portugues')).toThrow('Idioma desconhecido: portugues')
  })
})

describe('toCountry', () => {
  it.each([
    ['Brazil', 'Brasil'],
    ['Portugal', 'Portugal'],
    [null, null],
  ])('writes "%s" as "%s"', (value, country) => {
    expect(toCountry(value)).toBe(country)
  })
})
