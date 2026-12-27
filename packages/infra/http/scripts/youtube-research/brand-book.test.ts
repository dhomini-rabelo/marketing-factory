import { describe, expect, it } from 'vitest'
import { createBrandBook } from './brand-book'

const brands = createBrandBook({
  homeMarket: { name: 'Portugal', language: 'pt-PT', currency: 'EUR' },
  competitors: [
    { key: 'agendafacil', name: 'agenda.fácil', channel: null },
    { key: 'marcaja', name: 'MarcaJá', channel: '@marcaja' },
  ],
  otherBrands: { 'google agenda': 'Google Agenda', zapzap: 'zapZap' },
})

describe('toBrandName', () => {
  it.each([
    ['agendafacil', 'agenda.fácil'],
    ['marcaja', 'MarcaJá'],
    ['outra:google_agenda', 'Google Agenda'],
    ['google agenda', 'Google Agenda'],
  ])('writes "%s" with the spelling of the project', (value, name) => {
    expect(brands.toBrandName(value)).toBe(name)
  })

  it.each([
    ['outra:marca_nova', 'marca nova'],
    ['Google Agenda', 'Google Agenda'],
    ['outra:constructor', 'constructor'],
  ])('keeps "%s" as it was classified', (value, name) => {
    expect(brands.toBrandName(value)).toBe(name)
  })

  it.each([null, '', '(sem marca)'])('reads "%s" as no brand', (value) => {
    expect(brands.toBrandName(value)).toBeNull()
  })
})

describe('capitalizeSentence', () => {
  it.each([
    ['afiliado da ferramenta', 'Afiliado da ferramenta'],
    ['agenda.fácil no link da descrição', 'agenda.fácil no link da descrição'],
    ['zapZap patrocina o canal', 'zapZap patrocina o canal'],
  ])('writes "%s" as the start of a sentence', (text, sentence) => {
    expect(brands.capitalizeSentence(text)).toBe(sentence)
  })

  it('keeps a missing text as null', () => {
    expect(brands.capitalizeSentence(null)).toBeNull()
  })
})
