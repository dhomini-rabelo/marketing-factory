import { describe, expect, it } from 'vitest'
import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis/enterprise/entities/instagram-question'

describe('RESEARCH_CHAPTERS', () => {
  it('asks the same questions the domain accepts, in the same order', () => {
    const ids = RESEARCH_CHAPTERS.flatMap((chapter) => chapter.questions).map(({ id }) => id)

    expect(ids).toEqual([...INSTAGRAM_QUESTION_IDS])
  })
})
