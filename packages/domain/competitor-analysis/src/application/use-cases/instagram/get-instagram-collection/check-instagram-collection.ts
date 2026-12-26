import {
  INSTAGRAM_PAGE_LIMITS,
  InstagramStepStatus,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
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
  steps: InstagramStepProgress[]
  pages: {
    grok: InstagramPageUsage
    claudeInstagram: InstagramPageUsage
    external: InstagramPageUsage
  }
}

const GROK_STEP = 1
const CLAUDE_STEP = 2

export const INSTAGRAM_UNSAVED_ANSWERS: InstagramMissingPart = {
  part: 'respostas',
  reason: 'as respostas ainda não têm onde ser gravadas',
}

export function checkInstagramCollection({
  sessions,
  pages,
}: {
  sessions: InstagramSession[]
  pages: InstagramSessionPage[]
}): InstagramCollectionUsage {
  const usage = countPages(pages)
  const areGrokPagesOver = usage.grok.used >= usage.grok.limit

  return {
    steps: [
      checkGrokStep({ sessions: selectStep(sessions, GROK_STEP), areGrokPagesOver }),
      checkClaudeStep(selectStep(sessions, CLAUDE_STEP)),
    ],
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

function checkClaudeStep(sessions: InstagramSession[]): InstagramStepProgress {
  const delivered = findLatestDelivery(sessions)?.missing ?? []
  const hasSessions = sessions.length > 0

  return {
    step: CLAUDE_STEP,
    status: hasSessions ? InstagramStepStatus.HALF : InstagramStepStatus.NOT_STARTED,
    sessions: sessions.length,
    missing: [...delivered, INSTAGRAM_UNSAVED_ANSWERS],
  }
}
