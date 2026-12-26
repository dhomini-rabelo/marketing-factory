export type Issue = { field: string; message: string }

export type CheckResult = { ok: boolean; issues: Issue[] }

export type JsonRecord = Record<string, unknown>

export function isRecord(value: unknown): value is JsonRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function toResult(issues: Issue[]): CheckResult {
  return { ok: issues.length === 0, issues }
}

export function checkRecord(value: unknown, field: string, issues: Issue[]): JsonRecord | null {
  if (isRecord(value)) return value
  issues.push({ field, message: 'must be an object' })
  return null
}

export function checkString(
  value: unknown,
  field: string,
  issues: Issue[],
  options: { max: number; allowEmpty?: boolean },
): void {
  if (typeof value !== 'string') {
    issues.push({ field, message: 'must be a string' })
    return
  }
  if (!options.allowEmpty && value.trim() === '') issues.push({ field, message: 'must not be empty' })
  if (value.length > options.max) issues.push({ field, message: `must have at most ${options.max} characters` })
}

export function checkInteger(
  value: unknown,
  field: string,
  issues: Issue[],
  options: { min: number; max?: number; nullable?: boolean },
): void {
  if (value === null && options.nullable) return
  if (typeof value !== 'number' || !Number.isInteger(value)) {
    issues.push({ field, message: options.nullable ? 'must be an integer or null' : 'must be an integer' })
    return
  }
  if (value < options.min) issues.push({ field, message: `must be at least ${options.min}` })
  if (options.max !== undefined && value > options.max) issues.push({ field, message: `must be at most ${options.max}` })
}

export function checkBoolean(value: unknown, field: string, issues: Issue[]): void {
  if (typeof value !== 'boolean') issues.push({ field, message: 'must be true or false' })
}

export function isHttpUrl(value: string): boolean {
  try {
    const protocol = new URL(value).protocol
    return protocol === 'http:' || protocol === 'https:'
  } catch {
    return false
  }
}

export function checkUrl(
  value: unknown,
  field: string,
  issues: Issue[],
  options: { max: number; nullable?: boolean },
): void {
  if (value === null && options.nullable) return
  if (typeof value !== 'string' || !isHttpUrl(value)) {
    issues.push({ field, message: options.nullable ? 'must be an http(s) url or null' : 'must be an http(s) url' })
    return
  }
  if (value.length > options.max) issues.push({ field, message: `must have at most ${options.max} characters` })
}

export function checkEnum(value: unknown, field: string, issues: Issue[], allowed: readonly string[]): void {
  if (typeof value !== 'string' || !allowed.includes(value)) {
    issues.push({ field, message: `must be one of ${allowed.join(', ')}` })
  }
}

export function checkDay(value: unknown, field: string, issues: Issue[], options: { nullable?: boolean } = {}): void {
  if (value === null && options.nullable) return
  const isDay =
    typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
  if (!isDay) issues.push({ field, message: options.nullable ? 'must be a date (YYYY-MM-DD) or null' : 'must be a date (YYYY-MM-DD)' })
}

export function checkArray(value: unknown, field: string, issues: Issue[], max: number): unknown[] | null {
  if (!Array.isArray(value)) {
    issues.push({ field, message: 'must be a list' })
    return null
  }
  if (value.length > max) issues.push({ field, message: `must have at most ${max} items` })
  return value
}

export function rejectUnknownKeys(
  record: JsonRecord,
  allowed: readonly string[],
  field: string,
  issues: Issue[],
): void {
  for (const key of Object.keys(record)) {
    if (!allowed.includes(key)) issues.push({ field: `${field}.${key}`, message: 'unknown field' })
  }
}

export function requireKeys(record: JsonRecord, required: readonly string[], field: string, issues: Issue[]): void {
  for (const key of required) {
    if (!(key in record)) issues.push({ field: `${field}.${key}`, message: 'is required' })
  }
}
