import { describe, expect, it } from 'vitest'
import { buildAnalysisPrompt } from '@/pages/channel/linkedin/utils/build-analysis-prompt'
import type { ResearchStatus } from '@/pages/channel/linkedin/utils/research-status'

const completeStatus: ResearchStatus = {
  state: 'complete',
  approvedTotal: 2,
  collectedNames: ['Alfa Pesquisa', 'Beta Insights'],
  missingNames: [],
  partialNames: [],
  latestCollectedAt: '2026-12-24T00:44:00-03:00',
  latestCollectionDate: '2026-12-24',
}

const input = { projectName: 'Bancada', projectId: 'proj-1', status: completeStatus, apiUrl: 'http://127.0.0.1:7371' }

describe('buildAnalysisPrompt', () => {
  it('names the project, its id, the collected competitors and the collection date', () => {
    const prompt = buildAnalysisPrompt(input)

    expect(prompt).toContain('projeto "Bancada" (id proj-1)')
    expect(prompt).toContain('Concorrentes coletados (2): Alfa Pesquisa, Beta Insights.')
    expect(prompt).toContain('Data da coleta mais recente: 2026-12-24.')
  })

  it('orders to follow the method, read the latest collection folder, write analise.md and show the full research', () => {
    const prompt = buildAnalysisPrompt(input)

    expect(prompt).toContain('docs/pesquisa-linkedin/analise-claude.md')
    expect(prompt).toContain('pasta de coleta mais recente em docs/pesquisa-linkedin/coletas/')
    expect(prompt).toContain('sufixo -2, -3')
    expect(prompt).toContain('analise.md dentro dessa mesma pasta')
    expect(prompt).not.toContain('coletas/2026-12-24/analise.md')
    expect(prompt).toContain('5. Mostre a pesquisa completa na resposta')
  })

  it('orders to save the same result in the app with a PUT to the project analysis route', () => {
    const prompt = buildAnalysisPrompt(input)

    expect(prompt).toContain('4. Grave o mesmo resultado no app: PUT http://127.0.0.1:7371/projects/proj-1/channels/linkedin/analysis')
    expect(prompt).toContain('Content-Type: application/json')
    expect(prompt).toContain('docs/pesquisa-linkedin/analise-api.md')
    expect(prompt).toContain('se vier 400, corrija os campos apontados')
    expect(prompt).toContain('unknowns ou missing')
  })

  it('does not say the app is unaware of the analysis', () => {
    expect(buildAnalysisPrompt(input)).not.toContain('não sabe')
  })

  it('has no line about missing or partial competitors when the collection is complete', () => {
    const prompt = buildAnalysisPrompt(input)

    expect(prompt).not.toContain('sem coleta')
    expect(prompt).not.toContain('partial')
  })

  it('lists the competitors still missing and the ones that came partial', () => {
    const prompt = buildAnalysisPrompt({
      ...input,
      status: {
        ...completeStatus,
        state: 'partial',
        collectedNames: ['Alfa Pesquisa'],
        missingNames: ['Gama Dados'],
        partialNames: ['Alfa Pesquisa'],
      },
    })

    expect(prompt).toContain('Concorrentes coletados (1): Alfa Pesquisa.')
    expect(prompt).toContain('sem coleta, fora desta análise (1): Gama Dados.')
    expect(prompt).toContain('coleta parcial (status partial), amostra incompleta (1): Alfa Pesquisa.')
  })
})
