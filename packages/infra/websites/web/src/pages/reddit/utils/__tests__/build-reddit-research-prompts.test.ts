import { describe, expect, it } from 'vitest'
import { buildRedditResearchPrompts } from '@/pages/reddit/utils/build-reddit-research-prompts'
import { REDDIT_RESEARCH_PROMPT_TEMPLATES } from '@/pages/reddit/utils/reddit-research-prompt-templates'

const API_URL = 'http://127.0.0.1:7375'

const bakery = {
  templates: REDDIT_RESEARCH_PROMPT_TEMPLATES,
  projectName: 'Padaria da Ribeira',
  projectId: 'padaria-ribeira',
  approvedCompetitorNames: ['Padaria Ribeiro', 'Forno do Bairro'],
  apiUrl: API_URL,
}

const FIXED_TERMS = /cally|tl;dv|fireflies|\botter\b|fathom|meetgeek|tactiq|reuni(?:ão|ões)|meeting|\bzoom\b|\bBRL\b|R\$/i

describe.each(['collection', 'analysis'] as const)('buildRedditResearchPrompts, %s prompt of a bakery in Portugal', (step) => {
  const prompt = buildRedditResearchPrompts(bakery)[step]

  it('carries the project, the approved competitors and the API address', () => {
    expect(prompt).toContain('projeto "Padaria da Ribeira"')
    expect(prompt).toContain(
      `PROJECT_ID: padaria-ribeira. Em todo este texto, \`{projeto}\` quer dizer \`${API_URL}/projects/padaria-ribeira\`.`,
    )
    expect(prompt).toContain('\n- Padaria Ribeiro\n- Forno do Bairro\n')
  })

  it('leaves no marker behind', () => {
    expect(prompt).not.toMatch(/\{\{[A-Z_]+\}\}/)
    expect(prompt).not.toMatch(/PROJECT_NAME|COMPETITORS\b|\{API_URL/)
    expect(prompt).not.toContain('7341')
  })

  it('has no brand, category or currency of another project', () => {
    expect(prompt).not.toMatch(FIXED_TERMS)
  })
})

describe('buildRedditResearchPrompts, collection step', () => {
  const { collection } = buildRedditResearchPrompts(bakery)

  it('asks for the go-ahead before the first request to Reddit', () => {
    const notice = collection.indexOf('O `robots.txt` do Reddit')
    const goAhead = collection.indexOf('responda **continuar**')
    const stop = collection.indexOf('**Agora pare e espere a resposta.**')
    const firstRequest = collection.indexOf('## Se a resposta foi "continuar"')

    expect(notice).toBeGreaterThan(-1)
    expect(goAhead).toBeGreaterThan(notice)
    expect(stop).toBeGreaterThan(goAhead)
    expect(firstRequest).toBeGreaterThan(stop)
  })

  it('stops on a block without working around it', () => {
    expect(collection).toContain('**Pare na primeira vez e não contorne.**')
    expect(collection).toContain('não use proxy, cookie, login')
  })

  it('keeps every other country in a single side', () => {
    expect(collection).toContain('| qualquer outro país | `unico` em todas |')
  })
})

describe('buildRedditResearchPrompts, analysis step', () => {
  const { analysis } = buildRedditResearchPrompts(bakery)

  it('works only on what was collected and loads the research into the given API', () => {
    expect(analysis).toContain('**Não peça nada ao Reddit:**')
    expect(analysis).toContain(`API_URL="${API_URL}" packages/infra/http/node_modules/.bin/tsx`)
    expect(analysis).toContain('"$PWD/docs/pesquisa-reddit/coletas/padaria-ribeira/analise" padaria-ribeira')
  })

  it('splits the sides only when the home market is Brazil, and says what was not collected', () => {
    expect(analysis).toContain('**Se for outro país:** use `lado: unico` em **todas** as contagens.')
    expect(analysis).toContain('`| lacuna | — | não coletado: motivo | — | — |`')
  })
})

describe('buildRedditResearchPrompts', () => {
  it('ignores a trailing slash in the API url', () => {
    expect(buildRedditResearchPrompts({ ...bakery, apiUrl: `${API_URL}/` })).toEqual(buildRedditResearchPrompts(bakery))
  })

  it('says when there is no approved competitor', () => {
    const prompts = buildRedditResearchPrompts({ ...bakery, approvedCompetitorNames: [] })

    expect(prompts.collection).toContain('Nenhum concorrente aprovado.')
  })

  it('keeps names as plain text, in one line and without expanding markers or replacement patterns', () => {
    const prompts = buildRedditResearchPrompts({
      ...bakery,
      projectName: 'Pão $& {{API_URL}}',
      approvedCompetitorNames: ['Forno\ndo Bairro'],
    })

    expect(prompts.collection).toContain('projeto "Pão $& {{API_URL}}"')
    expect(prompts.collection).toContain('- Forno do Bairro')
  })

  it.each(['PROJECT_NAME', 'PROJECT_ID', 'COMPETITORS', 'API_URL'])('throws when a template loses the %s marker', (marker) => {
    const analysis = REDDIT_RESEARCH_PROMPT_TEMPLATES.analysis.replaceAll(`{{${marker}}}`, '')

    expect(() =>
      buildRedditResearchPrompts({ ...bakery, templates: { ...REDDIT_RESEARCH_PROMPT_TEMPLATES, analysis } }),
    ).toThrow(`falta o marcador ${marker}`)
  })

  it('throws when a template has a marker without value', () => {
    const collection = `${REDDIT_RESEARCH_PROMPT_TEMPLATES.collection}\n{{COUNTRY}}`

    expect(() =>
      buildRedditResearchPrompts({ ...bakery, templates: { ...REDDIT_RESEARCH_PROMPT_TEMPLATES, collection } }),
    ).toThrow('marcador sem valor: COUNTRY')
  })
})
