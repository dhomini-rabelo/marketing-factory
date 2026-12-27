import { describe, expect, it } from 'vitest'

import { XStageStatus } from '@/api/models/x'

import { explainXMissing } from '../utils/x-missing-reason'

const limits = {
  postsSeen: 10,
  notes: null,
  missing: [{ field: 'themes', reason: 'O X parou de carregar' }],
}
const search = { terms: ['tldv', 'tl;dv review'], resultsRead: 12 }

describe('explainXMissing', () => {
  it.each([
    [XStageStatus.NOT_STARTED, 'Ainda não coletado'],
    [XStageStatus.INTERRUPTED, 'A leitura parou antes do fim'],
  ])('looks at the stage first: %s', (stage, expected) => {
    expect(explainXMissing({ field: 'themes', stage, limits, search })).toBe(expected)
  })

  it('then uses the reason saved for the same field', () => {
    const reason = explainXMissing({ field: 'themes', stage: XStageStatus.DONE, limits, search })

    expect(reason).toBe('O X parou de carregar')
  })

  it('then says nothing was found, with the terms and how many results were read', () => {
    const reason = explainXMissing({ field: 'videos', limits, search })

    expect(reason).toContain('Nada encontrado')
    expect(reason).toContain('tldv')
    expect(reason).toContain('tl;dv review')
    expect(reason).toContain('12')
  })

  it('says the bot saved no reason when there is none', () => {
    expect(explainXMissing({ field: 'videos', limits })).toBe('A coleta não anotou o motivo')
  })

  it('says the old sample did not include the block', () => {
    const reason = explainXMissing({
      field: 'themes',
      stage: XStageStatus.NOT_STARTED,
      isOldSample: true,
    })

    expect(reason).toBe('não fazia parte desta leitura')
  })
})
