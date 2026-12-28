import type { ReadingKey } from '@/api/models/linkedin-competitor'

export const READING_LABELS: Record<ReadingKey, string> = {
  format: 'Formato dos posts',
  topics: 'Temas',
  frequency: 'Frequência',
  tone: 'Tom e maneira de comunicar',
  cta: 'Chamada para ação',
  topPost: 'Post de maior reação',
}

export const READING_ORDER: ReadingKey[] = ['format', 'topics', 'frequency', 'tone', 'cta', 'topPost']
