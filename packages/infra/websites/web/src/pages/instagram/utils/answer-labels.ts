import { InstagramAnswerState, InstagramCertaintyLevel } from '@/api/models/instagram'
import { describePublishedAt } from './external-page-labels'

export const CERTAINTY_LABELS: Record<InstagramCertaintyLevel, string> = {
  [InstagramCertaintyLevel.HIGH]: 'certeza alta',
  [InstagramCertaintyLevel.MEDIUM]: 'certeza média',
  [InstagramCertaintyLevel.LOW]: 'certeza baixa',
}

export const STATE_MARKS: Partial<Record<InstagramAnswerState, string>> = {
  [InstagramAnswerState.PARTIAL]: 'resposta parcial',
  [InstagramAnswerState.UNANSWERED]: 'sem resposta',
}

const STEP_LABELS = {
  1: 'etapa 1 · Grok',
  2: 'etapa 2 · Claude Code',
}

export function describeAnswerStep(step: 1 | 2 | null): string {
  return step ? STEP_LABELS[step] : 'nenhuma etapa responde'
}

export function describeSourceDate(publishedAt: string | null): string {
  return publishedAt ? describePublishedAt(publishedAt.slice(0, 10)) : 'data não informada'
}
