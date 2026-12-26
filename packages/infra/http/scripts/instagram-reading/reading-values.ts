import { InstagramLanguage, InstagramTopic } from '@domain/competitor-analysis'

const TOPICS_BY_NUMBER: Record<number, InstagramTopic> = {
  1: InstagramTopic.AI_MEETING_NOTES,
  2: InstagramTopic.MINUTES_AND_SUMMARY,
  3: InstagramTopic.AI_TOOLS,
  4: InstagramTopic.CORPORATE_HUMOR,
  5: InstagramTopic.TIME_MANAGEMENT,
  6: InstagramTopic.SALES,
}

export function readTopic(topicNumber: number): InstagramTopic {
  const topic = TOPICS_BY_NUMBER[topicNumber]

  if (!topic) {
    throw new Error(`Tema ${topicNumber} não existe na leitura`)
  }

  return topic
}

export function readLanguage(language: string | null): InstagramLanguage | null {
  if (language === null) {
    return null
  }

  const knownLanguage = Object.values(InstagramLanguage).find((value) => value === language)

  return knownLanguage ?? InstagramLanguage.OTHER
}
