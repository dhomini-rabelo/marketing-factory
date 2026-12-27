import {
  InstagramAnswer,
  InstagramAnswerState,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import {
  INSTAGRAM_PAGE_LIMITS,
  InstagramCollectionStatus,
  InstagramStepStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import { INSTAGRAM_QUESTION_IDS } from '@domain/competitor-analysis/enterprise/entities/instagram-question'
import {
  InstagramMissingPart,
  InstagramPlace,
  InstagramSession,
  InstagramSessionPage,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'

export type InstagramStepProgress = {
  step: number
  status: InstagramStepStatus
  sessions: number
  missing: InstagramMissingPart[]
}

export type InstagramPageUsage = { used: number; limit: number }

export type InstagramCollectionUsage = {
  status: InstagramCollectionStatus
  steps: InstagramStepProgress[]
  pages: {
    grok: InstagramPageUsage
    claudeInstagram: InstagramPageUsage
    external: InstagramPageUsage
  }
}

const GROK_STEP = 1
const CLAUDE_STEP = 2

export function checkInstagramCollection({
  sessions,
  pages,
  answers,
}: {
  sessions: InstagramSession[]
  pages: InstagramSessionPage[]
  answers: InstagramAnswer[]
}): InstagramCollectionUsage {
  const usage = countPages(pages)
  const areGrokPagesOver = usage.grok.used >= usage.grok.limit

  const steps = [
    checkGrokStep({ sessions: selectStep(sessions, GROK_STEP), areGrokPagesOver }),
    checkClaudeStep({ sessions: selectStep(sessions, CLAUDE_STEP), answers }),
  ]
  const isComplete = steps.every((step) => step.status === InstagramStepStatus.DONE)

  return {
    status: isComplete ? InstagramCollectionStatus.COMPLETE : InstagramCollectionStatus.PARTIAL,
    steps,
    pages: usage,
  }
}

function countPages(pages: InstagramSessionPage[]): InstagramCollectionUsage['pages'] {
  const grokPages = pages.filter((page) => page.step === GROK_STEP)
  const claudePages = pages.filter((page) => page.step === CLAUDE_STEP)
  const countPlace = (place: InstagramPlace) =>
    claudePages.filter((page) => page.place === place).length

  return {
    grok: { used: grokPages.length, limit: INSTAGRAM_PAGE_LIMITS.grok },
    claudeInstagram: {
      used: countPlace(InstagramPlace.INSTAGRAM),
      limit: INSTAGRAM_PAGE_LIMITS.claudeInstagram,
    },
    external: {
      used: countPlace(InstagramPlace.EXTERNAL),
      limit: INSTAGRAM_PAGE_LIMITS.external,
    },
  }
}

function selectStep(sessions: InstagramSession[], step: number): InstagramSession[] {
  return sessions.filter((session) => session.step === step)
}

function findLatestDelivery(sessions: InstagramSession[]): InstagramSession | null {
  return sessions.reduce<InstagramSession | null>(
    (latest, session) =>
      latest && latest.latestReadAt > session.latestReadAt ? latest : session,
    null,
  )
}

function checkGrokStep({
  sessions,
  areGrokPagesOver,
}: {
  sessions: InstagramSession[]
  areGrokPagesOver: boolean
}): InstagramStepProgress {
  const missing = findLatestDelivery(sessions)?.missing ?? []
  const progress = { step: GROK_STEP, sessions: sessions.length, missing }

  if (sessions.length === 0) {
    return { ...progress, status: InstagramStepStatus.NOT_STARTED }
  }

  const isDone = missing.length === 0 || areGrokPagesOver

  return { ...progress, status: isDone ? InstagramStepStatus.DONE : InstagramStepStatus.HALF }
}

function checkClaudeStep({
  sessions,
  answers,
}: {
  sessions: InstagramSession[]
  answers: InstagramAnswer[]
}): InstagramStepProgress {
  const delivered = findLatestDelivery(sessions)?.missing ?? []
  const openQuestionIds = listOpenQuestionIds(answers)
  const missing =
    openQuestionIds.length === 0
      ? delivered
      : [...delivered, describeOpenQuestions(openQuestionIds)]
  const progress = { step: CLAUDE_STEP, sessions: sessions.length, missing }

  if (sessions.length === 0) {
    return { ...progress, status: InstagramStepStatus.NOT_STARTED }
  }

  const isDone = missing.length === 0

  return { ...progress, status: isDone ? InstagramStepStatus.DONE : InstagramStepStatus.HALF }
}

function listOpenQuestionIds(answers: InstagramAnswer[]): string[] {
  const settledIds = new Set(
    answers.filter((answer) => !awaitsClaudeStep(answer)).map((answer) => answer.questionId),
  )

  return INSTAGRAM_QUESTION_IDS.filter((questionId) => !settledIds.has(questionId))
}

function awaitsClaudeStep(answer: InstagramAnswer): boolean {
  const isUnanswered = answer.state === InstagramAnswerState.UNANSWERED

  return isUnanswered && answer.unanswered.some((item) => item.step === CLAUDE_STEP)
}

function describeOpenQuestions(questionIds: string[]): InstagramMissingPart {
  return {
    part: 'respostas',
    reason: `perguntas sem resposta gravada ou que esperam esta etapa: ${questionIds.join(', ')}`,
  }
}
