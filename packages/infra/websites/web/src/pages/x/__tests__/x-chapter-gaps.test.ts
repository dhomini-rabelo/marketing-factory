import { describe, expect, it } from 'vitest'
import { type XRound, XMissingReason, XStage, XStageStatus } from '@/api/models/x'
import {
  type XMentionSearch,
  XMentionSearchPurpose,
  XSearchOutcome,
  XSearchStatus,
} from '@/api/models/x-competitor'
import {
  describeXMissingStep,
  describeXFailedSearches,
  findXSearchFailure,
  listXChapterGaps,
  XSearchFailure,
} from '@/pages/x/utils/x-chapter-gaps'
import type { XChapterId } from '@/pages/x/utils/x-chapters'
import {
  buildCompetitor,
  buildRound,
  buildStages,
  listMissing,
} from '@/pages/x/__tests__/x-util-fixtures'

function search(overrides: Partial<XMentionSearch> = {}): XMentionSearch {
  return {
    query: '"@tldview" -from:tldview',
    status: XSearchStatus.DONE,
    resultsRead: 20,
    valid: 12,
    purpose: null,
    start: null,
    end: null,
    reachedLimit: null,
    outcome: null,
    ...overrides,
  }
}

const stages = buildStages(XStageStatus.DONE, {
  [XStage.PEOPLE]: XStageStatus.NOT_STARTED,
  [XStage.REPUTATION]: XStageStatus.INTERRUPTED,
})

function buildPartialRound(searches: XMentionSearch[] = [], missing: [string, string][] = []) {
  const competitor = buildCompetitor({
    stages,
    mentionSearches: searches,
    limits: {
      postsSeen: 0,
      notes: 'porta 7477 na máquina',
      missing: missing.map(([field, reason]) => ({ field, reason })),
    },
  })

  return buildRound({
    competitors: [competitor],
    missing: {
      competitors: [
        { name: 'tl;dv', reason: XMissingReason.PARTIAL, stages },
        ...listMissing(['Fathom', 'Otter']),
      ],
      creators: XMissingReason.NOT_SAVED,
      category: XMissingReason.NOT_SAVED,
      synthesis: XMissingReason.NOT_SAVED,
    },
  })
}

const listItems = (chapter: XChapterId, round = buildPartialRound()) =>
  listXChapterGaps(chapter, round).map((unknown) => unknown.item)

describe('x chapter gaps', () => {
  it('lists only the stages and documents that affect the chapter', () => {
    expect(listItems('people')).toEqual([
      'O que publicam as pessoas de tl;dv: ainda não lido',
      'Ainda não lidas: Fathom, Otter',
    ])
    expect(listItems('mentions')).toEqual([
      'O que está por trás das menções de tl;dv: leitura interrompida',
      'Ainda não lidas: Fathom, Otter',
    ])
    expect(listItems('category')).toEqual(['Categoria: ainda não lida'])
    expect(listItems('creators')).toEqual(['Criadores: ainda não lidos'])
    expect(listItems('gaps')).toEqual([
      'Ainda não lidas: Fathom, Otter',
      'A síntese ainda não foi escrita',
    ])
  })

  it('names a search without purpose by its text, never leaving a hole', () => {
    const items = listItems('mentions', buildPartialRound([search({ reachedLimit: true })]))

    expect(items).toContain(
      'A busca ""@tldview" -from:tldview" de tl;dv tinha mais resultado do que foi lido',
    )
    expect(items.join(' ')).not.toMatch(/null|undefined|busca {2}/)
  })

  it('says in one line which searches had more results than were read', () => {
    const cut = (purpose: XMentionSearchPurpose) => search({ reachedLimit: true, purpose })
    const { HANDLE, BRAND, COMPLAINT, PORTUGUESE } = XMentionSearchPurpose
    const round = buildRound({
      competitors: [
        buildCompetitor({ mentionSearches: [cut(HANDLE), cut(BRAND), cut(COMPLAINT)] }),
        buildCompetitor({
          name: 'Fathom',
          mentionSearches: [cut(HANDLE), cut(BRAND), cut(PORTUGUESE)],
        }),
      ],
    })

    expect(listItems('mentions', round).filter((item) => item.includes('mais resultado'))).toEqual([
      'Tinham mais resultado do que foi lido as buscas pelo @ e pelo nome de tl;dv e Fathom; de queixas de tl;dv; em português de Fathom',
    ])
  })

  it('tells a failed search with posts read apart from one with nothing read', () => {
    const failed = XSearchOutcome.OPERATOR_FAILED
    const items = listItems(
      'mentions',
      buildPartialRound([
        search({ outcome: failed, purpose: XMentionSearchPurpose.HANDLE }),
        search({ outcome: failed, purpose: XMentionSearchPurpose.SWITCH, resultsRead: 0, valid: 0 }),
      ]),
    )

    expect(items).toContain('A busca pelo @ de tl;dv não funcionou; usamos uma busca alternativa')
    expect(items).toContain(
      'A busca de trocas de tl;dv não funcionou. Não dá para dizer que não existe',
    )
    expect(findXSearchFailure([search(), null])).toBeNull()
    expect(findXSearchFailure([search({ outcome: failed })])).toBe(XSearchFailure.FALLBACK)
    expect(findXSearchFailure([search({ outcome: failed, resultsRead: 0 })])).toBe(
      XSearchFailure.FAILED,
    )
  })

  it('says a failed search once, even when the collector also noted it as a limit', () => {
    const round = buildPartialRound(
      [
        search({
          outcome: XSearchOutcome.OPERATOR_FAILED,
          purpose: XMentionSearchPurpose.SWITCH,
          resultsRead: 0,
          valid: 0,
        }),
      ],
      [['mentionSearches', 'A busca de troca de ferramenta não funcionou.']],
    )

    for (const chapter of ['overview', 'mentions', 'companies'] as const) {
      expect(listItems(chapter, round).filter((item) => /busca/i.test(item))).toEqual([
        'A busca de trocas de tl;dv não funcionou. Não dá para dizer que não existe',
      ])
    }
  })

  it('keeps each failed search of a company said', () => {
    const failed = (purpose: XMentionSearchPurpose) =>
      search({ outcome: XSearchOutcome.OPERATOR_FAILED, purpose, resultsRead: 0, valid: 0 })
    const { SWITCH, COMPLAINT } = XMentionSearchPurpose
    const round = buildPartialRound(
      [failed(SWITCH), failed(COMPLAINT)],
      [['mentionSearches', 'Duas buscas não funcionaram.']],
    )

    expect(listItems('mentions', round).filter((item) => /busca/i.test(item))).toEqual([
      'A busca de trocas de tl;dv não funcionou. Não dá para dizer que não existe',
      'A busca de queixas de tl;dv não funcionou. Não dá para dizer que não existe',
    ])
    expect(describeXFailedSearches([failed(SWITCH), failed(COMPLAINT)])).toBe(
      'As buscas de trocas e de queixas não funcionaram. Não dá para dizer que não existe.',
    )
    expect(describeXFailedSearches([search()])).toBeNull()
  })

  it('says the situation of each missing field of the chapter, never the collector text', () => {
    const round = buildPartialRound(
      [],
      [
        ['positioning.audience', 'A bio não declara público.'],
        ['posts[pinned].metrics.views', 'Veio zero'],
        ['representatives', 'Ninguém encontrado.'],
        ['stages.people', 'Etapa people adiada.'],
        ['somethingNew', 'Ficou de fora.'],
      ],
    )
    const posts = listItems('posts', round)

    expect(posts).toContain(
      'Público-alvo no posicionamento de tl;dv: procuramos e não achamos público-alvo no posicionamento',
    )
    expect(posts).toContain(
      'Visualizações do post fixado de tl;dv: procuramos e não achamos visualizações do post fixado',
    )
    expect(posts.join(' ')).not.toMatch(/bio não declara|Veio zero|Ninguém/)
    expect(listItems('overview', round)).toContain(
      'Parte da coleta de tl;dv: leitura incompleta',
    )
    expect(listItems('overview', round).join(' ')).not.toMatch(
      /7477|Etapa people|somethingNew|Ficou de fora/,
    )
  })

  it('never says nobody was found before the people search starts', () => {
    const missing: [string, string][] = [
      ['representatives', 'Ninguém encontrado.'],
      ['representativeSearch', 'Nenhuma busca feita.'],
    ]
    const round = buildPartialRound([], missing)

    for (const chapter of ['people', 'companies', 'overview'] as const) {
      expect(listItems(chapter, round).join(' ')).not.toMatch(/Ninguém|Nenhuma busca/)
    }
    expect(listItems('people', round)).toContain('O que publicam as pessoas de tl;dv: ainda não lido')
  })

  it('says the people search found nobody when it ran', () => {
    const competitor = buildCompetitor({
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'representatives', reason: 'Ninguém encontrado.' }],
      },
    })

    expect(listItems('people', buildRound({ competitors: [competitor] }))).toContain(
      'Quem fala pela empresa de tl;dv: procuramos e não achamos quem fala pela empresa',
    )
  })

  it('keeps a gap of a document without a company visible', () => {
    const round = buildRound({
      category: {
        limits: { postsSeen: 0, notes: null, missing: [{ field: 'xpto', reason: 'porta 7477' }] },
      } as unknown as XRound['category'],
    })

    expect(listItems('category', round)).toContain('Parte da coleta: leitura incompleta')
  })

  it('names the step missing to answer the chapter', () => {
    const round = buildPartialRound()

    expect(describeXMissingStep('people', round)).toBe('Ainda falta ler: quem fala pela empresa.')
    expect(describeXMissingStep('moments', round)).toBe('Ainda falta ler: reputação.')
    expect(describeXMissingStep('category', round)).toBe('Ainda falta ler: categoria.')
    expect(describeXMissingStep('gaps', round)).toBe('Falta a síntese.')
    expect(describeXMissingStep('mentions', buildRound())).toBe('Falta ler as empresas.')
  })

  it('writes once a sentence that repeats for several companies', () => {
    const names = ['Fireflies.ai', 'Otter.ai', 'Fathom']
    const competitors = names.map((name) =>
      buildCompetitor({
        name,
        stages: buildStages(XStageStatus.DONE, {
          [XStage.PEOPLE]: XStageStatus.NOT_STARTED,
        }),
      }),
    )
    const round = buildRound({
      competitors,
      missing: {
        competitors: competitors.map(({ name, stages }) => ({
          name,
          reason: XMissingReason.PARTIAL,
          stages,
        })),
        category: null,
        creators: null,
        synthesis: null,
      },
    })

    expect(listItems('people', round)).toEqual([
      'O que publicam as pessoas de Fireflies.ai, Otter.ai e Fathom: ainda não lido',
    ])
  })
})
