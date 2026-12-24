import { z } from 'zod'

export const xProjectParamsSchema = z.object({ id: z.string() })

export const xRoundParamsSchema = xProjectParamsSchema.extend({ roundId: z.string() })

export const xCompetitorParamsSchema = xRoundParamsSchema.extend({ name: z.string() })

export const xRoundQuerySchema = z.object({ include: z.string().optional() })

export const xRoundBodySchema = z.object({
  tool: z.string(),
  startedAt: z.string(),
  note: z.string().nullable(),
})
