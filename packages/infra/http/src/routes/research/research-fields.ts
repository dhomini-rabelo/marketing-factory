import { z } from 'zod'

const MAXIMUM_ITEMS = 2000

export const shortText = z.string().min(1).max(300)
export const longText = z.string().min(1).max(5000)
export const webUrl = z.url({ protocol: /^https?$/ })
export const day = z.iso.date()
export const count = z.int().min(0)
export const language = z.enum(['pt', 'en', 'other'])
export const homeMarket = z.strictObject({ name: shortText, language: shortText, currency: shortText })

export function listOf<Item extends z.ZodType>(item: Item, maximum = MAXIMUM_ITEMS) {
  return z.array(item).max(maximum)
}
