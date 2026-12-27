import { z } from 'zod'
import type { TiktokRoundData } from '@domain/competitor-analysis'
import { formatIssuePath } from '@infra/http/middlewares/error-handler'
import { TiktokRoundBodyError } from '@infra/http/routes/tiktok/tiktok-round-body-error'
import {
  MISSING_SHAPE,
  OWNER_SHAPE,
  tiktokRoundBodySchema,
} from '@infra/http/routes/tiktok/tiktok-round-schemas'
import type { FieldIssueHttp } from '@infra/http/services/error-messages'

type BodyIssue = z.core.$ZodIssue

const PERSONAL_DATA_KEYS = [
  'bio',
  'email',
  'phone',
  'telefone',
  'whatsapp',
  'contact',
  'contato',
  'demographics',
  'demografia',
  'age',
  'idade',
  'gender',
  'genero',
]

const CUSTOMER_IDENTITY_KEYS = [
  'name',
  'nome',
  'author',
  'autor',
  'photo',
  'foto',
  'avatar',
  'profile',
  'profileurl',
  'perfil',
]

const CUSTOMERS_CHAPTER = 'customers'

export function parseTiktokRoundBody(body: unknown): TiktokRoundData {
  const result = tiktokRoundBodySchema.safeParse(body)

  if (!result.success) {
    throw new TiktokRoundBodyError(listBodyFieldIssues(result.error.issues, body))
  }

  return result.data
}

function listBodyFieldIssues(issues: BodyIssue[], body: unknown): FieldIssueHttp[] {
  const fieldIssues = issues.flatMap((issue) => convertIssue(issue, [], body))
  const keys = fieldIssues.map((fieldIssue) => `${fieldIssue.field} ${fieldIssue.code}`)

  return fieldIssues.filter((_fieldIssue, position) => keys.indexOf(keys[position]) === position)
}

function convertIssue(issue: BodyIssue, parentPath: PropertyKey[], body: unknown): FieldIssueHttp[] {
  const path = [...parentPath, ...issue.path]

  if (issue.code === 'unrecognized_keys') {
    return issue.keys.map((key) => describeExtraField([...path, key]))
  }

  if (issue.code === 'custom') {
    return [describeCustomIssue(issue, path)]
  }

  const value = readValue(body, path)

  if (value === undefined || value === null) {
    return [buildFieldIssue(path, 'REQUIRED', describeAbsence(issue))]
  }

  if (issue.code === 'invalid_union') {
    return convertUnionIssue(issue, path, body)
  }

  return [describeValueIssue(issue, path)]
}

function acceptsMissing(issue: BodyIssue) {
  return issue.message === MISSING_SHAPE
}

function expectsOwner(issue: BodyIssue) {
  return issue.message === OWNER_SHAPE
}

function describeAbsence(issue: BodyIssue) {
  if (expectsOwner(issue)) {
    return `is required, send ${OWNER_SHAPE}`
  }

  return acceptsMissing(issue) ? `is required, send the value or ${MISSING_SHAPE}` : 'is required'
}

function describeWrongOwner(path: PropertyKey[], owner: unknown): FieldIssueHttp[] {
  const forbiddenFields = Object.keys(Object(owner))
    .map((key) => [...path, key])
    .filter(isForbiddenField)

  return [
    buildFieldIssue(path, 'INVALID_FORMAT', `must be ${OWNER_SHAPE}`),
    ...forbiddenFields.map(describeExtraField),
  ]
}

function convertUnionIssue(
  issue: z.core.$ZodIssueInvalidUnion,
  path: PropertyKey[],
  body: unknown,
): FieldIssueHttp[] {
  if ('options' in issue && issue.discriminator) {
    return [describeInvalidOption(path, issue.options ?? [])]
  }

  if (expectsOwner(issue)) {
    return describeWrongOwner(path, readValue(body, path))
  }

  const matchingShapeIssues = issue.errors.find((optionIssues) => optionIssues.some(pointsInside))

  if (matchingShapeIssues) {
    return matchingShapeIssues.flatMap((nested) => convertIssue(nested, path, body))
  }

  const unionIssues = issue.errors.flat()
  const options = unionIssues.flatMap((nested) =>
    nested.code === 'invalid_value' ? nested.values : [],
  )

  if (options.length > 0) {
    return [describeInvalidOption(path, [...options, '{ other }'])]
  }

  const expectedTypes = unionIssues.flatMap((nested) => {
    if (nested.code !== 'invalid_type') {
      return []
    }

    return [nested.expected === 'object' && acceptsMissing(issue) ? MISSING_SHAPE : nested.expected]
  })

  return [buildFieldIssue(path, 'INVALID_FORMAT', `must be of type ${expectedTypes.join(' or ')}`)]
}

function pointsInside(issue: BodyIssue) {
  return issue.path.length > 0 || issue.code === 'unrecognized_keys'
}

function describeValueIssue(issue: BodyIssue, path: PropertyKey[]): FieldIssueHttp {
  if (issue.code === 'too_big') {
    return describeTooBig(issue, path)
  }

  if (issue.code === 'too_small') {
    return issue.origin === 'string' || issue.origin === 'array'
      ? buildFieldIssue(path, 'REQUIRED', 'is required')
      : buildFieldIssue(path, 'INVALID_FORMAT', `must be at least ${issue.minimum}`)
  }

  if (issue.code === 'invalid_value') {
    return describeInvalidOption(path, issue.values)
  }

  if (issue.code === 'invalid_type') {
    return buildFieldIssue(path, 'INVALID_FORMAT', `must be of type ${issue.expected}`)
  }

  if (issue.code === 'invalid_format' && issue.format === 'url') {
    return buildFieldIssue(path, 'INVALID_FORMAT', 'must be a valid link')
  }

  if (issue.code === 'invalid_format' && issue.format === 'datetime') {
    return buildFieldIssue(
      path,
      'INVALID_FORMAT',
      'must be a date and time with time zone, such as 2026-12-24T00:10:00-03:00',
    )
  }

  return buildFieldIssue(path, 'INVALID_FORMAT', 'must be a date in YYYY-MM-DD')
}

function describeTooBig(issue: z.core.$ZodIssueTooBig, path: PropertyKey[]): FieldIssueHttp {
  if (issue.origin === 'string') {
    return buildFieldIssue(path, 'TOO_LONG', `must have at most ${issue.maximum} characters`)
  }

  if (issue.origin === 'array') {
    return buildFieldIssue(path, 'TOO_MANY', `must have at most ${issue.maximum} items`)
  }

  return buildFieldIssue(path, 'INVALID_FORMAT', `must be at most ${issue.maximum}`)
}

function describeCustomIssue(issue: z.core.$ZodIssueCustom, path: PropertyKey[]): FieldIssueHttp {
  if (issue.params?.code === 'REQUIRED') {
    return buildFieldIssue(path, 'REQUIRED', 'is required')
  }

  if (issue.params?.code === 'TOO_LONG') {
    const { limit, unit } = issue.params

    return buildFieldIssue(path, 'TOO_LONG', `must have at most ${limit} ${unit}`)
  }

  if (issue.params?.code === 'INVALID_FORMAT') {
    return buildFieldIssue(path, 'INVALID_FORMAT', String(issue.params.problem))
  }

  return buildFieldIssue(path, 'INVALID_FORMAT', 'must be a real date in YYYY-MM-DD')
}

function describeExtraField(path: PropertyKey[]): FieldIssueHttp {
  if (isForbiddenField(path)) {
    return buildFieldIssue(
      path,
      'FORBIDDEN_FIELD',
      'must not be stored, remove it and tell the user what was removed',
    )
  }

  return buildFieldIssue(path, 'UNKNOWN_FIELD', 'is not a field of this body, remove it')
}

function isForbiddenField(path: PropertyKey[]) {
  const key = normalizeKey(String(path.at(-1)))
  const isCustomerIdentity = path[0] === CUSTOMERS_CHAPTER && CUSTOMER_IDENTITY_KEYS.includes(key)

  return PERSONAL_DATA_KEYS.includes(key) || isCustomerIdentity
}

function normalizeKey(key: string) {
  return key
    .normalize('NFD')
    .replace(/[\p{Mn}-]/gu, '')
    .toLowerCase()
}

function describeInvalidOption(path: PropertyKey[], options: z.core.util.Primitive[]) {
  return buildFieldIssue(path, 'INVALID_OPTION', `must be one of: ${options.map(String).join(', ')}`)
}

function buildFieldIssue(path: PropertyKey[], code: string, problem: string): FieldIssueHttp {
  const field = formatIssuePath(path)

  return { field, code, message: `${field} ${problem}` }
}

function readValue(body: unknown, path: PropertyKey[]): unknown {
  return path.reduce<unknown>(
    (value, segment) => (value as Record<PropertyKey, unknown> | null | undefined)?.[segment],
    body,
  )
}
