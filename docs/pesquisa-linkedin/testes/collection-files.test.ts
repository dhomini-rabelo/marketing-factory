import { describe, expect, it } from 'vitest'

import { buildCollectionPaths, slugify } from './collection-files'

const BASE = 'docs/pesquisa-linkedin/coletas'
const STARTED_AT = '2026-12-06T15:20:00-03:00'
const COMPETITORS = [{ name: 'Alfa Pesquisa' }, { name: 'Beta Insights' }]

describe('collection files', () => {
  it('T13 builds the slug in lowercase, without accents, with a dash instead of spaces', () => {
    expect(slugify('Alfa Pesquisa')).toBe('alfa-pesquisa')
    expect(slugify('Pesquisa & Opinião S.A.')).toBe('pesquisa-opiniao-s-a')
    expect(slugify('  Ágil   Ção ')).toBe('agil-cao')
  })

  it('T13 uses the start date as folder and the four fixed names', () => {
    const paths = buildCollectionPaths({ base: BASE, startedAt: STARTED_AT, existing: [], competitors: COMPETITORS })

    expect(paths.folder).toBe('2026-12-06')
    expect(paths.directory).toBe(`${BASE}/2026-12-06`)
    expect(paths.pages).toBe(`${BASE}/2026-12-06/paginas.json`)
    expect(paths.report).toBe(`${BASE}/2026-12-06/relatorio.md`)
    expect(paths.synthesis).toBe(`${BASE}/2026-12-06/sintese-app.json`)
    expect(paths.competitors).toEqual({
      'alfa-pesquisa': `${BASE}/2026-12-06/concorrentes/alfa-pesquisa.json`,
      'beta-insights': `${BASE}/2026-12-06/concorrentes/beta-insights.json`,
    })
    expect(paths.appPosts).toEqual({
      'alfa-pesquisa': `${BASE}/2026-12-06/app-posts/alfa-pesquisa.json`,
      'beta-insights': `${BASE}/2026-12-06/app-posts/beta-insights.json`,
    })
  })

  it('T13 never writes in an earlier folder and adds -2 and -3 when the date exists', () => {
    const second = buildCollectionPaths({
      base: BASE,
      startedAt: STARTED_AT,
      existing: ['2026-09-14', '2026-12-06'],
      competitors: COMPETITORS,
    })
    const third = buildCollectionPaths({
      base: `${BASE}/`,
      startedAt: STARTED_AT,
      existing: ['2026-12-06', '2026-12-06-2'],
      competitors: COMPETITORS,
    })

    expect(second.folder).toBe('2026-12-06-2')
    expect(third.folder).toBe('2026-12-06-3')
    expect(third.directory).toBe(`${BASE}/2026-12-06-3`)
  })

  it('T13 has no dated copy when there was no previous analysis', () => {
    const paths = buildCollectionPaths({ base: BASE, startedAt: STARTED_AT, existing: [], competitors: COMPETITORS })

    expect(paths.previousApp).toBeNull()
    expect(paths.previousPosts).toEqual({})
  })

  it('T13 names the dated copies with the date of the previous collectedAt', () => {
    const paths = buildCollectionPaths({
      base: BASE,
      startedAt: STARTED_AT,
      existing: [],
      competitors: [
        { name: 'Alfa Pesquisa', previousPostsCollectedAt: '2026-09-14T17:05:00.000Z' },
        { name: 'Beta Insights', previousPostsCollectedAt: null },
      ],
      previousAppCollectedAt: '2026-09-14T17:05:00.000Z',
    })

    expect(paths.previousApp).toBe(`${BASE}/2026-12-06/analise-anterior-app_2026-09-14.json`)
    expect(paths.previousPosts).toEqual({
      'alfa-pesquisa': `${BASE}/2026-12-06/analise-anterior-posts_alfa-pesquisa_2026-09-14.json`,
    })
  })
})
