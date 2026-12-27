import { describe, expect, it } from 'vitest'

import { makeTiktokCreator } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { countCreatorTypes } from '@/pages/channel/tiktok/utils/creator-types'

describe('countCreatorTypes', () => {
  it('counts creators by type, most frequent first, with the first creator of each as example', () => {
    const founder = makeTiktokCreator({ type: 'fundador' })
    const teacher = makeTiktokCreator({ type: 'professor' })
    const otherTeacher = makeTiktokCreator({ type: 'professor' })

    expect(countCreatorTypes([founder, teacher, otherTeacher])).toEqual([
      { type: 'professor', count: 2, example: teacher },
      { type: 'fundador', count: 1, example: founder },
    ])
  })

  it('keeps the arrival order on a tie', () => {
    const creators = [makeTiktokCreator({ type: 'fundador' }), makeTiktokCreator({ type: 'professor' })]

    expect(countCreatorTypes(creators).map((row) => row.type)).toEqual(['fundador', 'professor'])
  })

  it('returns nothing without creators', () => {
    expect(countCreatorTypes([])).toEqual([])
  })
})
