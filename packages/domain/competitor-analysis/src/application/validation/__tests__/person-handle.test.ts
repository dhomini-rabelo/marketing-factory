import { describe, expect, it } from 'vitest'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { checkPersonHandle } from '@domain/competitor-analysis/application/validation/person-handle'

const check = (value: string) => checkPersonHandle({ field: 'text', value })

describe('checkPersonHandle', () => {
  it.each([
    ['a letter', 'thanks @maria'],
    ['a number', 'thanks @9lives'],
    ['an underscore', 'thanks @_maria'],
    ['a dot', 'thanks @.maria'],
  ])('refuses an @ followed by %s', (_description, value) => {
    const issue = check(value)

    expect(issue).toEqual({
      field: 'text',
      code: CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED,
    })
  })

  it.each([
    ['followed by a space', 'tips @ work'],
    ['at the end of the text', 'tips @'],
    ['absent', 'tips at work'],
  ])('accepts an @ %s', (_description, value) => {
    const issue = check(value)

    expect(issue).toBeNull()
  })
})
