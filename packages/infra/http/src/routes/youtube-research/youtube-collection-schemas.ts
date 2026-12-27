import { z } from 'zod'
import { YOUTUBE_COLLECTION_STATUSES } from '@domain/competitor-analysis'
import { count, day, listOf, longText, shortText, webUrl } from '@infra/http/routes/research/research-fields'

const MAXIMUM_STOP_REASON_LENGTH = 20000

export const youtubeCollectionParamsSchema = z.object({ id: z.string() })

export const youtubeCollectionBodySchema = z
  .strictObject({
    collectedAt: day,
    status: z.enum(YOUTUBE_COLLECTION_STATUSES),
    stopReason: z.string().min(1).max(MAXIMUM_STOP_REASON_LENGTH).nullable(),
    folder: longText,
    competitors: listOf(
      z.strictObject({ name: shortText, channelUrl: webUrl.nullable(), videos: count }),
    ).min(1),
    counts: z.strictObject({
      searches: count,
      videos: count,
      transcripts: count,
      channels: count,
      commentedVideos: count,
    }),
  })
  .refine(({ status, stopReason }) => status === 'complete' || stopReason !== null, {
    path: ['stopReason'],
    message: 'stopReason is required when status is partial or blocked',
  })
