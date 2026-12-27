import { INSTAGRAM_TOPIC_NAMES } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-comparisons/instagram-topic-names'
import { describe, expect, it } from 'vitest'

import { TOPIC_LABELS } from '../topic-labels'

describe('topic names', () => {
  it('matches the names the calculation uses with the labels of the screen', () => {
    expect(INSTAGRAM_TOPIC_NAMES).toEqual(TOPIC_LABELS)
  })
})
