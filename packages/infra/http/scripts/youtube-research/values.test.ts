import { describe, expect, it } from 'vitest'
import { toBrandName } from './values'

describe('toBrandName', () => {
  it.each([
    ['outra:microsoft_teams', 'Microsoft Teams'],
    ['outra:microsoft_copilot', 'Microsoft Copilot'],
    ['outra:read_ai', 'Read AI'],
    ['chatgpt', 'ChatGPT'],
    ['secondbrain voicepad', 'SecondBrain VoicePad'],
    ['outra:meetergo', 'meetergo'],
    ['tldv', 'tl;dv'],
    ['fireflies', 'Fireflies.ai'],
  ])('writes "%s" with the official spelling', (value, name) => {
    expect(toBrandName(value)).toBe(name)
  })

  it.each([null, '', '(sem marca)'])('reads "%s" as no brand', (value) => {
    expect(toBrandName(value)).toBeNull()
  })

  it('refuses a brand it does not know', () => {
    expect(() => toBrandName('outra:marca_nova')).toThrow('Marca desconhecida: marca nova')
  })
})
