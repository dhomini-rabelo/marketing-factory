import { isDeepStrictEqual } from 'node:util'

export type MeasuredFieldsMerge<Fields> = {
  merged: Fields
  conflictingFields: string[]
}

export type MeasuredReading<Value> = {
  value: Value | null
  readAt: Date | null
}

export function mergeMeasuredFields<Fields extends object>(input: {
  stored: Fields
  incoming: Partial<Fields>
}): MeasuredFieldsMerge<Fields> {
  const { stored, incoming } = input
  const fields = Object.keys(incoming) as (keyof Fields & string)[]
  const arrivedFields = fields.filter((field) => !isEmpty(incoming[field]))
  const filledFields = arrivedFields.filter((field) => isEmpty(stored[field]))
  const conflictingFields = arrivedFields.filter(
    (field) => !isEmpty(stored[field]) && !isDeepStrictEqual(stored[field], incoming[field]),
  )
  const filledValues = Object.fromEntries(filledFields.map((field) => [field, incoming[field]]))

  return { merged: { ...stored, ...filledValues }, conflictingFields }
}

export function keepLatestReading<Reading extends MeasuredReading<unknown>>(
  stored: Reading,
  incoming: Reading,
): Reading {
  if (isEmpty(incoming.value)) {
    return stored
  }

  const isStoredEmpty = isEmpty(stored.value)
  const isIncomingLater = readInstant(incoming) > readInstant(stored)

  return isStoredEmpty || isIncomingLater ? incoming : stored
}

export function keepReasonsOfEmptyFields(input: {
  fields: object
  storedReasons: Record<string, string>
  incomingReasons: Record<string, string>
}): Record<string, string> {
  const fields = new Map(Object.entries(input.fields))
  const reasons = Object.entries({ ...input.storedReasons, ...input.incomingReasons })

  return Object.fromEntries(reasons.filter(([field]) => isEmpty(fields.get(field))))
}

function readInstant(reading: MeasuredReading<unknown>): number {
  return reading.readAt?.getTime() ?? 0
}

function isEmpty(value: unknown): value is null | undefined {
  return value === null || value === undefined
}
