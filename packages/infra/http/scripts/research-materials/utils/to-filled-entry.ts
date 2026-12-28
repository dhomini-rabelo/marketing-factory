import type { SheetValue } from './sheet'

export function toFilledEntry([column, value]: [string, unknown]): [string, SheetValue][] {
  if (value === null || value === undefined) {
    return []
  }

  if (typeof value === 'string') {
    return value.trim() === '' ? [] : [[column, value]]
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return [[column, value]]
  }

  return [[column, JSON.stringify(value)]]
}
