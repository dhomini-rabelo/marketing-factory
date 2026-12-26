import { z } from 'zod'

export const measure = z.number().min(0)

export const videoType = z.enum([
  'tutorial', 'review', 'comparison', 'list', 'demo', 'news', 'institutional', 'use_case', 'other',
])
