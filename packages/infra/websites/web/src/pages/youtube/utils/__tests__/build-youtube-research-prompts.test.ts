import { describe, expect, it } from 'vitest'
import { buildYoutubeResearchPrompts } from '@/pages/youtube/utils/build-youtube-research-prompts'
import { YOUTUBE_RESEARCH_PROMPT_TEMPLATES } from '@/pages/youtube/utils/youtube-research-prompt-templates'

const API_URL = 'http://127.0.0.1:7375'

const bakery = {
  templates: YOUTUBE_RESEARCH_PROMPT_TEMPLATES,
  projectName: 'Padaria da Ribeira',
  projectId: 'padaria-ribeira',
  approvedCompetitorNames: ['Padaria Ribeiro', 'Forno do Bairro'],
  apiUrl: API_URL,
}

const FIXED_TERMS = /cally|tl;dv|fireflies|otter|fathom|meetgeek|tactiq|bra[sz]il|\bBRL\b|R\$|\b20\d{2}\b/i

describe.each(['collection', 'analysis'] as const)('buildYoutubeResearchPrompts, %s prompt of a bakery in Portugal', (step) => {
  const prompt = buildYoutubeResearchPrompts(bakery)[step]

  it('carries the project, the approved competitors and the API address', () => {
    expect(prompt).toContain('projeto "Padaria da Ribeira"')
    expect(prompt).toContain(
      `PROJECT_ID: padaria-ribeira. Em todo este texto, \`{projeto}\` quer dizer \`${API_URL}/projects/padaria-ribeira\`.`,
    )
    expect(prompt).toContain('\n- Padaria Ribeiro\n- Forno do Bairro\n')
  })

  it('leaves no marker behind', () => {
    expect(prompt).not.toContain('{{')
    expect(prompt).not.toMatch(/PROJECT_NAME|COMPETITORS\b|\{API_URL/)
    expect(prompt).not.toContain('7341')
  })

  it('has no brand, country, currency or year of another project', () => {
    expect(prompt).not.toMatch(FIXED_TERMS)
  })
})

describe('buildYoutubeResearchPrompts, collection step', () => {
  const { collection } = buildYoutubeResearchPrompts(bakery)

  it('asks for the go-ahead before the first command that reaches YouTube', () => {
    const notice = collection.indexOf('A coleta automática contraria os termos de uso do YouTube. O YouTube pode')
    const stop = collection.indexOf('**Agora pare e espere a resposta.**')
    const firstRequest = collection.indexOf('coletor.py --pasta')

    expect(collection).toContain('responda **continuar**')
    expect(notice).toBeGreaterThan(-1)
    expect(stop).toBeGreaterThan(notice)
    expect(firstRequest).toBeGreaterThan(stop)
  })

  it('stops on a block and registers what was collected', () => {
    expect(collection).toContain('**Bloqueio. Pare a coleta**')
    expect(collection).toContain('**Não contorne:**')
    expect(collection).toContain('PUT {projeto}/youtube-research/collection')
  })
})

describe('buildYoutubeResearchPrompts, analysis step', () => {
  const { analysis } = buildYoutubeResearchPrompts(bakery)

  it('works only on what was collected and loads the research into the given API', () => {
    expect(analysis).toContain('**Não peça nada novo ao YouTube:**')
    expect(analysis).not.toContain('coletor.py --pasta')
    expect(analysis).toContain(
      `API_URL=${API_URL} pnpm exec tsx scripts/load-youtube-research.ts $P/pesquisa.sqlite padaria-ribeira`,
    )
  })

  it('leaves the general market to the Início page', () => {
    expect(analysis).toContain('pertencem à pesquisa de mercado da página de Início')
    expect(analysis).not.toContain('market-research/chapters')
  })
})

describe('buildYoutubeResearchPrompts', () => {
  it('ignores a trailing slash in the API url', () => {
    expect(buildYoutubeResearchPrompts({ ...bakery, apiUrl: `${API_URL}/` })).toEqual(buildYoutubeResearchPrompts(bakery))
  })

  it('says when there is no approved competitor', () => {
    const prompts = buildYoutubeResearchPrompts({ ...bakery, approvedCompetitorNames: [] })

    expect(prompts.collection).toContain('Nenhum concorrente aprovado.')
  })

  it('keeps names as plain text, in one line and without expanding markers or replacement patterns', () => {
    const prompts = buildYoutubeResearchPrompts({
      ...bakery,
      projectName: 'Pão $& {{API_URL}}',
      approvedCompetitorNames: ['Forno\ndo Bairro'],
    })

    expect(prompts.collection).toContain('projeto "Pão $& {{API_URL}}"')
    expect(prompts.collection).toContain('- Forno do Bairro')
  })

  it.each(['PROJECT_NAME', 'PROJECT_ID', 'COMPETITORS', 'API_URL'])('throws when a template loses the %s marker', (marker) => {
    const analysis = YOUTUBE_RESEARCH_PROMPT_TEMPLATES.analysis.replaceAll(`{{${marker}}}`, '')

    expect(() =>
      buildYoutubeResearchPrompts({ ...bakery, templates: { ...YOUTUBE_RESEARCH_PROMPT_TEMPLATES, analysis } }),
    ).toThrow(`falta o marcador ${marker}`)
  })

  it('throws when a template has a marker without value', () => {
    const collection = `${YOUTUBE_RESEARCH_PROMPT_TEMPLATES.collection}\n{{COUNTRY}}`

    expect(() =>
      buildYoutubeResearchPrompts({ ...bakery, templates: { ...YOUTUBE_RESEARCH_PROMPT_TEMPLATES, collection } }),
    ).toThrow('marcador sem valor: COUNTRY')
  })
})
