import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { YoutubeTopic } from '@domain/competitor-analysis'
import { z } from 'zod'
import { certainty } from '../../src/routes/research/research-evidence-schemas'
import { listOf, longText, shortText } from '../../src/routes/research/research-fields'

export const TOPIC_READINGS_ID = 'topics'

const MAXIMUM_READING_VIDEOS = 10

const readingsSchema = z
  .strictObject({
    readings: z.array(
      z.strictObject({
        topicId: shortText,
        text: longText,
        certainty,
        videoIds: listOf(longText, MAXIMUM_READING_VIDEOS).min(1),
      }),
    ),
  })
  .superRefine(({ readings }, context) => {
    readings.forEach(({ topicId }, index) => {
      if (readings.findIndex((reading) => reading.topicId === topicId) !== index) {
        context.addIssue({ code: 'custom', path: ['readings', index, 'topicId'], message: `tema repetido: ${topicId}` })
      }
    })
  })

export type TopicReadings = Map<string, NonNullable<YoutubeTopic['reading']>>

function parseJson(content: string): unknown {
  try {
    return JSON.parse(content)
  } catch (error) {
    throw new Error(`Leituras inválidas: topics.json: JSON malformado: ${(error as Error).message}`)
  }
}

export function readTopicReadingsFile(path: string): TopicReadings {
  const result = readingsSchema.safeParse(parseJson(readFileSync(path, 'utf8')))

  if (!result.success) {
    const problems = result.error.issues.map(
      (issue) => `topics.json, campo ${issue.path.join('.') || '(raiz)'}: ${issue.message}`,
    )

    throw new Error(`Leituras inválidas:\n${problems.join('\n')}`)
  }

  return new Map(result.data.readings.map(({ topicId, ...reading }) => [topicId, reading]))
}

export function readTopicReadings(chaptersDirectory: string): TopicReadings {
  const path = join(chaptersDirectory, `${TOPIC_READINGS_ID}.json`)

  return existsSync(path) ? readTopicReadingsFile(path) : new Map()
}
