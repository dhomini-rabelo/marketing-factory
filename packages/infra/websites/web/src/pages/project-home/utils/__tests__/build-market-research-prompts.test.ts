import { describe, expect, it } from 'vitest'
import { buildMarketResearchPrompts } from '@/pages/project-home/utils/build-market-research-prompts'
import { MARKET_RESEARCH_PROMPT_TEMPLATES } from '@/pages/project-home/utils/market-research-prompt-templates'

const API_URL = 'http://127.0.0.1:7375'

const bakery = {
  templates: MARKET_RESEARCH_PROMPT_TEMPLATES,
  projectName: 'Padaria da Ribeira',
  projectId: 'padaria-ribeira',
  approvedCompetitorNames: ['Padaria Ribeiro', 'Forno do Bairro'],
  apiUrl: API_URL,
}

const FIXED_TERMS = /cally|tl;dv|fireflies|otter|fathom|meetgeek|tactiq|bra[sz]il|\bBRL\b|R\$|\b20\d{2}\b/i

describe.each(['research', 'summary'] as const)('buildMarketResearchPrompts, %s prompt of a bakery in Portugal', (step) => {
  const prompt = buildMarketResearchPrompts(bakery)[step]

  it('carries the project, the approved competitors and the API address', () => {
    expect(prompt).toContain('projeto "Padaria da Ribeira"')
    expect(prompt).toContain(
      `PROJECT_ID: padaria-ribeira. Em todo este texto, \`{projeto}\` quer dizer \`${API_URL}/projects/padaria-ribeira\`.`,
    )
    expect(prompt).toContain('\n- Padaria Ribeiro\n- Forno do Bairro\n')
  })

  it('leaves no marker behind', () => {
    expect(prompt).not.toContain('{{')
    expect(prompt).not.toMatch(/PROJECT_NAME|COMPETITORS\b|API_URL/)
    expect(prompt).not.toContain('7341')
  })

  it('has no brand, country, currency or year of another project', () => {
    expect(prompt).not.toMatch(FIXED_TERMS)
  })
})

describe('buildMarketResearchPrompts', () => {
  it('saves three chapters in the first step and only the summary in the second', () => {
    const prompts = buildMarketResearchPrompts(bakery)

    expect(prompts.research).toContain('nesta ordem: `market`, `customers`, `competitors`')
    expect(prompts.research).not.toContain('chapters/summary')
    expect(prompts.summary).toContain('PUT {projeto}/market-research/chapters/summary')
  })

  it('ignores a trailing slash in the API url', () => {
    expect(buildMarketResearchPrompts({ ...bakery, apiUrl: `${API_URL}/` })).toEqual(buildMarketResearchPrompts(bakery))
  })

  it('says when there is no approved competitor', () => {
    const prompts = buildMarketResearchPrompts({ ...bakery, approvedCompetitorNames: [] })

    expect(prompts.research).toContain('Nenhum concorrente aprovado.')
  })

  it('keeps names as plain text, in one line and without expanding markers or replacement patterns', () => {
    const prompts = buildMarketResearchPrompts({
      ...bakery,
      projectName: 'Pão $& {{API_URL}}',
      approvedCompetitorNames: ['Forno\ndo Bairro'],
    })

    expect(prompts.research).toContain('projeto "Pão $& {{API_URL}}"')
    expect(prompts.research).toContain('- Forno do Bairro')
  })

  it.each(['PROJECT_NAME', 'PROJECT_ID', 'COMPETITORS', 'API_URL'])('throws when a template loses the %s marker', (marker) => {
    const summary = MARKET_RESEARCH_PROMPT_TEMPLATES.summary.replaceAll(`{{${marker}}}`, '')

    expect(() =>
      buildMarketResearchPrompts({ ...bakery, templates: { ...MARKET_RESEARCH_PROMPT_TEMPLATES, summary } }),
    ).toThrow(`falta o marcador ${marker}`)
  })

  it('throws when a template has a marker without value', () => {
    const research = `${MARKET_RESEARCH_PROMPT_TEMPLATES.research}\n{{COUNTRY}}`

    expect(() =>
      buildMarketResearchPrompts({ ...bakery, templates: { ...MARKET_RESEARCH_PROMPT_TEMPLATES, research } }),
    ).toThrow('marcador sem valor: COUNTRY')
  })
})
