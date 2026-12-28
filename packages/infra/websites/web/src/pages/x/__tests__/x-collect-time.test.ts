import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import { XPromptKind } from '@/layout/utils/prompts/build-x-prompt'
import { describeXPromptTime } from '../utils/x-collect-time'
import { buildRound, buildStages, COMPETITOR_NAMES, listMissing } from './x-util-fixtures'

const startWithPilot = { kind: XPromptKind.START, pilot: true, replacedRoundId: null } as const
const newRound = { kind: XPromptKind.START, pilot: false, replacedRoundId: null } as const
const nothingMissing = { competitors: [], creators: null, category: null, synthesis: null }

function buildMissingRound(missing: Parameters<typeof buildRound>[0]) {
  return buildRound({ id: 'round-9', ...missing })
}

describe('describeXPromptTime', () => {
  it('tells the pilot and the whole collection when the pilot comes first', () => {
    const time = describeXPromptTime({
      rounds: [],
      choice: startWithPilot,
      competitorNames: COMPETITOR_NAMES,
    })
    expect(time).toMatch(/até 13 dias, com até 300 posts por dia\.$/)
    expect(time).toContain('Primeiro o piloto: só tl;dv')
  })

  it('tells only the whole collection for a new round without the pilot', () => {
    expect(
      describeXPromptTime({ rounds: [], choice: newRound, competitorNames: COMPETITOR_NAMES }),
    ).toBe('Até 13 dias, com até 300 posts por dia.')
  })

  it('counts the days still missing when finishing the pilot', () => {
    const round = buildMissingRound({
      missing: { ...nothingMissing, competitors: listMissing(COMPETITOR_NAMES) },
    })
    expect(
      describeXPromptTime({
        rounds: [round],
        choice: { kind: XPromptKind.FINISH_PILOT, roundId: 'round-9' },
        competitorNames: COMPETITOR_NAMES,
      }),
    ).toBe('Faltam até 12 dias de coleta.')
  })

  it('says one day in the singular when continuing', () => {
    const round = buildMissingRound({
      missing: {
        ...nothingMissing,
        competitors: [
          {
            ...listMissing(COMPETITOR_NAMES)[0],
            stages: buildStages(XStageStatus.DONE, { [XStage.RECENT]: XStageStatus.NOT_STARTED }),
          },
        ],
      },
    })
    expect(
      describeXPromptTime({
        rounds: [round],
        choice: { kind: XPromptKind.CONTINUE, roundId: 'round-9' },
        competitorNames: COMPETITOR_NAMES,
      }),
    ).toBe('Falta até 1 dia de coleta.')
  })

  it('says nothing when no day is missing', () => {
    expect(
      describeXPromptTime({
        rounds: [buildMissingRound({ missing: nothingMissing })],
        choice: { kind: XPromptKind.CONTINUE, roundId: 'round-9' },
        competitorNames: COMPETITOR_NAMES,
      }),
    ).toBeNull()
  })

  it('says nothing while the competitor names are not there', () => {
    expect(
      describeXPromptTime({ rounds: [], choice: startWithPilot, competitorNames: [] }),
    ).toBeNull()
  })
})
