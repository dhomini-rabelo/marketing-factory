import { describe, expect, it } from 'vitest'
import { ADS_COLLECTION_RATIONALE_PREFIX } from '@/layout/utils/ads-research-documents'
import { ADS_RESEARCH_PROMPT_TEMPLATES } from '@/pages/channel/ads/utils/ads-research-prompt-templates'
import { buildAdsResearchPrompts } from '@/pages/channel/ads/utils/build-ads-research-prompts'

const API_URL = 'http://127.0.0.1:4567'
const PROJECT_ID = 'padaria-ribeira'

const input = {
  templates: ADS_RESEARCH_PROMPT_TEMPLATES,
  projectName: 'Padaria\n  da Ribeira',
  projectId: PROJECT_ID,
  approvedCompetitorNames: ['Padaria Ribeiro', 'Forno do Bairro'],
  apiUrl: `${API_URL}//`,
}

const prompts = buildAdsResearchPrompts(input)
const bothPrompts = [prompts.collection, prompts.analysis]

function expectInOrder(text: string, excerpts: string[]) {
  const positions = excerpts.map((excerpt) => text.indexOf(excerpt))

  positions.forEach((position) => expect(position).toBeGreaterThan(-1))
  expect(positions).toEqual([...positions].sort((first, second) => first - second))
}

describe('buildAdsResearchPrompts', () => {
  it('fills every marker of both prompts with the project, the competitors and the API address', () => {
    for (const prompt of bothPrompts) {
      expect(prompt).toContain('projeto "Padaria da Ribeira"')
      expect(prompt).toContain('\n- Padaria Ribeiro\n- Forno do Bairro\n')
      expect(prompt).toContain(`${API_URL}/projects/${PROJECT_ID}`)
      expect(prompt).toContain(`PROJETO = "${API_URL}/projects/${PROJECT_ID}"`)
      expect(prompt).not.toMatch(/\{\{[A-Z_]+\}\}/)
    }
  })

  it('removes the trailing slashes of the API address', () => {
    for (const prompt of bothPrompts) {
      expect(prompt).not.toContain(`${API_URL}/${'/'}`)
      expect(prompt).not.toContain('7341')
    }
  })

  it('says when there is no approved competitor', () => {
    const empty = buildAdsResearchPrompts({ ...input, approvedCompetitorNames: [] })

    expect(empty.collection).toContain('Nenhum concorrente aprovado.')
    expect(empty.analysis).toContain('Nenhum concorrente aprovado.')
  })

  it('carries nothing of a specific project in either prompt', () => {
    for (const prompt of bothPrompts) {
      expect(prompt).not.toMatch(/cally|quando-formos-agir/i)
    }
  })

  it('checks the ignored folder and waits for "continuar" before reading any library', () => {
    expectInOrder(prompts.collection, ['.gitignore', 'responda **continuar**', '## Se a resposta foi "continuar"'])
  })

  it('names the five situations of the coverage table', () => {
    for (const situation of ['lida', 'exige login', 'bloqueada', 'leitura não permitida', 'não consultada']) {
      expect(prompts.collection).toContain(`\`${situation}\``)
    }
  })

  it('forbids working around a block', () => {
    expect(prompts.collection).toContain('Não troque de rede, navegador, conta, endereço')
    expect(prompts.collection).toContain('Não procure espelho')
  })

  it('states the limits of the channel route and the five aspects', () => {
    expect(prompts.analysis).toContain('| `rationale` | até 1000 caracteres')
    expect(prompts.analysis).toContain('| `bestContent.type` | até 200 caracteres')
    expect(prompts.analysis).toContain('| `bestContent.evidence` | até 500 caracteres')
    expect(prompts.analysis).toContain('| `findings` | até 30,')
    expect(prompts.analysis).toContain('| `statement` | até 300 caracteres')
    expect(prompts.analysis).toContain('até 500 caracteres; até 100 caracteres')

    for (const aspect of ['format', 'topic', 'frequency', 'performance', 'cta']) {
      expect(prompts.analysis).toContain(`\`${aspect}\``)
    }
  })

  it('reads the saved analysis, asks before replacing it and only then sends the new one', () => {
    expectInOrder(prompts.analysis, [
      'gravar-analise.py --ler',
      'pergunte se é para substituir',
      'gravar-analise.py --enviar',
    ])
    expect(prompts.analysis).toContain('"analise": pedir("GET", "/channels/ads")[1]')
    expect(prompts.analysis).toContain(`FRASE = "${ADS_COLLECTION_RATIONALE_PREFIX}"`)
  })

  it('writes only to the ads channel route', () => {
    const programPaths = [...prompts.analysis.matchAll(/pedir\("PUT", "([^"]+)"/g)].map((match) => match[1])
    const textPaths = [...prompts.analysis.matchAll(/PUT \{projeto\}([^`\s]+)/g)].map((match) => match[1])

    expect(programPaths).toEqual(['/channels/ads'])
    expect(textPaths).toEqual(['/channels/ads'])
  })

  it('gives an analysis example whose rationale starts with the sentence that links it to the collection', () => {
    const example = prompts.analysis.match(/^```json\n([\s\S]*?)\n```$/m)?.[1] ?? '{}'

    expect(JSON.parse(example).rationale.startsWith(ADS_COLLECTION_RATIONALE_PREFIX)).toBe(true)
  })
})
