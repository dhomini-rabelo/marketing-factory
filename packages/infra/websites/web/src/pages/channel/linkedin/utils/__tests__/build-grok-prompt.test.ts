import { describe, expect, it } from 'vitest'
import { buildGrokPrompt } from '@/pages/channel/linkedin/utils/build-grok-prompt'
import { GROK_PROMPT_TEMPLATE } from '@/pages/channel/linkedin/utils/grok-prompt-template'

const PROJECT_ID = '029e49d1-3351-498d-8cbf-7acf51b2024f'
const API_URL = 'http://127.0.0.1:7375'

function buildReal(apiUrl = API_URL) {
  return buildGrokPrompt({ template: GROK_PROMPT_TEMPLATE, projectId: PROJECT_ID, apiUrl })
}

describe('buildGrokPrompt with the real docs/pesquisa-linkedin/prompt-grok.md', () => {
  it('writes the project id and the API url where the template asks to replace them', () => {
    const prompt = buildReal()

    expect(prompt).toContain(`PROJECT_ID: ${PROJECT_ID}. Em todo este texto, \`{projeto}\` quer dizer \`${API_URL}/projects/${PROJECT_ID}\`.`)
    expect(prompt).toContain(`A API do app fica em \`${API_URL}\` (esta máquina).`)
  })

  it('leaves no placeholder behind', () => {
    const prompt = buildReal()

    expect(prompt).not.toContain('7341')
    expect(prompt).not.toContain('/projects/PROJECT_ID')
    expect(prompt).not.toContain('troque pelo id')
  })

  it('changes only those two lines of the template', () => {
    const templateLines = GROK_PROMPT_TEMPLATE.split('\n')
    const promptLines = buildReal().split('\n')

    const changed = promptLines.filter((line, index) => line !== templateLines[index])
    expect(promptLines).toHaveLength(templateLines.length)
    expect(changed).toHaveLength(2)
  })

  it('ignores a trailing slash in the API url', () => {
    expect(buildReal(`${API_URL}/`)).toBe(buildReal())
  })
})

describe('buildGrokPrompt markers', () => {
  const template = [
    'PROJECT_ID: troque pelo id do projeto antes de colar (o id que aparece no endereço do projeto no app). Em todo este texto, `{projeto}` quer dizer `http://127.0.0.1:7341/projects/PROJECT_ID`.',
    '- A API do app fica em `http://127.0.0.1:7341` (esta máquina).',
  ].join('\n')

  it('fills a minimal template', () => {
    expect(buildGrokPrompt({ template, projectId: 'p1', apiUrl: 'http://api' })).toBe(
      [
        'PROJECT_ID: p1. Em todo este texto, `{projeto}` quer dizer `http://api/projects/p1`.',
        '- A API do app fica em `http://api` (esta máquina).',
      ].join('\n'),
    )
  })

  it('fails visibly when the project line marker is gone from the template', () => {
    const changed = template.replace('troque pelo id do projeto', 'informe o id')

    expect(() => buildGrokPrompt({ template: changed, projectId: 'p1', apiUrl: 'http://api' })).toThrow('O prompt do Grok mudou')
  })

  it('fails visibly when the API line marker is gone from the template', () => {
    const changed = template.replace('A API do app fica em', 'O servidor fica em')

    expect(() => buildGrokPrompt({ template: changed, projectId: 'p1', apiUrl: 'http://api' })).toThrow('O prompt do Grok mudou')
  })
})
