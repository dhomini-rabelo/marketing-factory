import type { YoutubeTopicVerdict } from '@/api/models/youtube-research-topics'

export const TOPIC_VERDICT_LABELS: Record<YoutubeTopicVerdict, string> = {
  performed: 'rendeu',
  middle: 'no meio',
  underperformed: 'não rendeu',
  too_early: 'cedo para dizer',
  no_date: 'sem como comparar',
  no_baseline: 'sem como comparar',
}
