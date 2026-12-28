import { describe, expect, it } from 'vitest'

import { XMissingReason, XRoundStatus, XStage, XStageStatus, XTool } from '@/api/models/x'
import { XCollectionStatus, XSearchStatus } from '@/api/models/x-competitor'
import type { XCreatorsDocument } from '@/api/models/x-round-document'

import {
  canStartNewXCollection,
  describeXEmptyCreators,
  describeXRoundPosition,
  findXLastCompleteRound,
  getXBanner,
  getXCollectState,
  selectXRound,
  XBannerKind,
} from '../utils/x-round-state'
import {
  buildCompetitor,
  buildRound,
  buildStages,
  buildSummary,
  COMPETITOR_NAMES,
  listMissing,
} from './x-util-fixtures'

const [PILOT, ...OTHERS] = COMPETITOR_NAMES

const pilotMissing = {
  competitors: listMissing(OTHERS),
  creators: XMissingReason.NOT_SAVED,
  category: XMissingReason.NOT_SAVED,
  synthesis: XMissingReason.NOT_SAVED,
} as const

const runningPilot = buildRound({
  savedCompetitorsCount: 1,
  competitors: [
    buildCompetitor({
      stages: buildStages(XStageStatus.DONE, {
        [XStage.MENTIONS]: XStageStatus.NOT_STARTED,
        [XStage.PEOPLE]: XStageStatus.NOT_STARTED,
      }),
    }),
  ],
  missing: {
    ...pilotMissing,
    competitors: [
      { name: PILOT, reason: XMissingReason.PARTIAL, stages: null },
      ...listMissing(OTHERS),
    ],
  },
})

const pilotOnly = buildRound({
  savedCompetitorsCount: 1,
  competitors: [buildCompetitor()],
  missing: pilotMissing,
})

describe('getXBanner', () => {
  it('says the collection is open when nothing was saved, before any other banner', () => {
    const banner = getXBanner(buildRound({ tool: XTool.CLAUDE_CODE }), [])

    expect(banner?.text).toBe('Coleta aberta, nada gravado ainda')
  })

  it('warns that the old sample was read without login', () => {
    const banner = getXBanner({ ...pilotOnly, tool: XTool.CLAUDE_CODE }, [])

    expect(banner?.text).toBe(
      'Amostra anterior, lida sem login. Não segue o método de 12 meses.',
    )
  })

  it('says where the collection stopped', () => {
    const round = buildRound({
      savedCompetitorsCount: 1,
      competitors: [
        buildCompetitor({
          stages: buildStages(XStageStatus.DONE, { [XStage.INSIDE]: XStageStatus.INTERRUPTED }),
        }),
      ],
    })

    expect(getXBanner(round, [round])).toEqual({
      kind: XBannerKind.INTERRUPTED,
      text: 'A coleta parou em tl;dv: posts abertos. O que já foi lido está gravado. Copie o prompt para continuar.',
    })
  })

  it('says where it stopped when a search was interrupted', () => {
    const round = {
      ...pilotOnly,
      competitors: [
        buildCompetitor({
          mentionSearches: [
            {
              query: 'tldv',
              status: XSearchStatus.INTERRUPTED,
              resultsRead: 1,
              valid: 0,
              purpose: null,
              start: null,
              end: null,
              reachedLimit: null,
              outcome: null,
            },
          ],
        }),
      ],
    }

    expect(getXBanner(round, [round])?.text).toContain('A coleta parou em tl;dv: menções.')
  })

  it('lists the missing stages while the pilot runs', () => {
    expect(getXBanner(runningPilot, [runningPilot])).toEqual({
      kind: XBannerKind.PILOT_RUNNING,
      text: 'Piloto em andamento. Ainda falta ler, sobre o tl;dv: menções e quem fala pela empresa.',
    })
  })

  it('asks to check the pilot when only it was saved', () => {
    expect(getXBanner(pilotOnly, [pilotOnly])).toEqual({
      kind: XBannerKind.PILOT_ONLY,
      text: '1 de 6 gravado. Confira o tl;dv e copie o prompt para continuar.',
    })
  })

  it('is just partial when an earlier round of the same tool already had the pilot', () => {
    const earlier = buildSummary({
      id: 'round-0',
      startedAt: '2026-11-01T12:00:00.000Z',
      missing: pilotMissing,
    })

    expect(getXBanner(pilotOnly, [earlier, pilotOnly])?.kind).toBe(XBannerKind.PARTIAL)
    expect(
      getXBanner(pilotOnly, [{ ...earlier, tool: XTool.CLAUDE_CODE }, pilotOnly])?.kind,
    ).toBe(XBannerKind.PILOT_ONLY)
  })

  it('counts the saved competitors and lists what is missing', () => {
    const round = buildRound({
      savedCompetitorsCount: 5,
      missing: {
        competitors: listMissing(['Avoma']),
        creators: XMissingReason.NOT_SAVED,
        category: null,
        synthesis: XMissingReason.NOT_SAVED,
      },
    })

    expect(getXBanner(round, [round])?.text).toBe(
      '5 de 6 concorrentes gravados. Falta: Avoma, criadores, síntese.',
    )
  })

  it('shows no banner for a complete round', () => {
    const round = { ...pilotOnly, status: XRoundStatus.COMPLETE }

    expect(getXBanner(round, [round])).toBeNull()
  })
})

describe('describeXEmptyCreators', () => {
  const creators = (status: XCollectionStatus, pending: number) =>
    ({
      status,
      creators: [],
      searches: Array.from({ length: pending }, () => ({
        status: XSearchStatus.INTERRUPTED,
      })),
    }) as unknown as XCreatorsDocument

  it('treats an empty complete search as a result', () => {
    expect(describeXEmptyCreators(creators(XCollectionStatus.COMPLETE, 0))).toBe(
      'Nenhum criador com vídeo em português ou inglês nos últimos 12 meses. Isso é um resultado: as buscas foram feitas.',
    )
  })

  it('says how many searches are missing while partial', () => {
    const text = describeXEmptyCreators(creators(XCollectionStatus.PARTIAL, 3))

    expect(text).toContain('Nenhum criador até agora')
    expect(text).toContain('3 buscas')
  })

  it('says nothing when there are creators', () => {
    const document = { creators: [{}] } as unknown as XCreatorsDocument

    expect(describeXEmptyCreators(document)).toBeNull()
  })
})

describe('choosing the round', () => {
  const complete = buildSummary({
    id: 'old',
    status: XRoundStatus.COMPLETE,
    startedAt: '2026-10-01T12:00:00.000Z',
  })
  const latest = buildSummary({ id: 'new' })
  const rounds = [complete, latest]

  it('opens the latest round, even if partial, unless one is asked for', () => {
    expect(selectXRound(rounds, null)?.id).toBe('new')
    expect(selectXRound(rounds, 'old')?.id).toBe('old')
    expect(selectXRound(rounds, 'unknown')).toBeNull()
    expect(describeXRoundPosition(rounds, 'new')).toBe('Rodada 2 de 2 · a última')
  })

  it('offers the last complete round of the same tool while a new collection runs', () => {
    expect(findXLastCompleteRound(rounds, latest)?.id).toBe('old')
    expect(findXLastCompleteRound(rounds, complete)).toBeNull()
    expect(
      findXLastCompleteRound([{ ...complete, tool: XTool.CLAUDE_CODE }, latest], latest),
    ).toBeNull()
  })

  it('allows a new collection only while the latest real round is partial', () => {
    expect(canStartNewXCollection(rounds)).toBe(true)
    expect(canStartNewXCollection([complete])).toBe(false)
  })
})

describe('getXCollectState', () => {
  const grokBot = (overrides: Parameters<typeof buildRound>[0]) =>
    buildRound({ tool: XTool.GROK_BOT, ...overrides })
  const newerExample = grokBot({
    id: 'example',
    tool: XTool.EXAMPLE,
    status: XRoundStatus.PARTIAL,
    startedAt: '2026-12-20T12:00:00.000Z',
  })
  const complete = grokBot({ id: 'complete', status: XRoundStatus.COMPLETE })

  it('is not done when the Grok bot never collected', () => {
    expect(getXCollectState([])).toBe('not-done')
    expect(getXCollectState([newerExample, buildRound({ tool: XTool.CLAUDE_CODE })])).toBe(
      'not-done',
    )
  })

  it('follows the latest Grok bot round, whatever newer samples say', () => {
    expect(getXCollectState([grokBot({ status: XRoundStatus.PARTIAL })])).toBe('partial')
    expect(getXCollectState([complete, newerExample])).toBe('done')
  })

  it('is outdated when the complete round has a stale synthesis', () => {
    expect(getXCollectState([{ ...complete, staleSynthesis: true }])).toBe('outdated')
  })
})
