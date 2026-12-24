import { FieldErrorCode, FieldsValidationError } from '@domain/projects'

const X_ROUND_SECTIONS = ['competitors', 'creators', 'category', 'synthesis'] as const

export type XRoundSection = (typeof X_ROUND_SECTIONS)[number]

export function parseXRoundInclude(include: string | undefined): XRoundSection[] {
  if (include === undefined) {
    return [...X_ROUND_SECTIONS]
  }

  const requested = include.split(',')

  if (!requested.every(isXRoundSection)) {
    throw new FieldsValidationError([
      { field: 'include', code: FieldErrorCode.INVALID_OPTION, variables: [...X_ROUND_SECTIONS] },
    ])
  }

  return requested.filter(isXRoundSection)
}

function isXRoundSection(value: string): value is XRoundSection {
  return (X_ROUND_SECTIONS as readonly string[]).includes(value)
}
