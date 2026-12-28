import {
  InstagramStepStatus,
  type InstagramCollectionProgress,
  type InstagramMissingPart,
  type InstagramPageUsage,
} from '@/api/models/instagram'
import type { ResearchStepState } from '@/layout/components/research/research-step-card'
import { COLLECTION_STEPS, StepDestination } from '@/pages/instagram/utils/collection-steps'
import { formatAmount } from '@/pages/instagram/utils/format'

const STEP_CARD_STATES: Record<InstagramStepStatus, ResearchStepState> = {
  [InstagramStepStatus.NOT_STARTED]: 'not-done',
  [InstagramStepStatus.HALF]: 'partial',
  [InstagramStepStatus.DONE]: 'done',
}
const READING_STEP = 2

function findStep(progress: InstagramCollectionProgress | null, stepNumber: number) {
  return progress?.steps.find((step) => step.step === stepNumber)
}

function countAwaitingPosts({
  progress,
  stepNumber,
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
}) {
  const isReadingStep = stepNumber === READING_STEP

  return isReadingStep ? (progress?.posts.awaitingRead ?? 0) : 0
}

function describeAwaitingPosts(awaitingPosts: number) {
  if (awaitingPosts === 0) return null

  return `${formatAmount({
    value: awaitingPosts,
    singular: 'post escolhido ainda espera leitura',
    plural: 'posts escolhidos ainda esperam leitura',
  })}.`
}

type StepLookup = {
  progress: InstagramCollectionProgress | null
  stepNumber: number
}

export function getStepState({ progress, stepNumber }: StepLookup): ResearchStepState {
  const current = findStep(progress, stepNumber)

  return current ? STEP_CARD_STATES[current.status] : 'not-done'
}

export function isNextStep({ progress, stepNumber }: StepLookup): boolean {
  const nextStep = COLLECTION_STEPS.find(
    ({ number }) => findStep(progress, number)?.status !== InstagramStepStatus.DONE,
  )

  return nextStep?.number === stepNumber
}

function describeUsage({ used, limit }: InstagramPageUsage) {
  return `${used} de ${limit} páginas`
}

export type SavedExternalPages = {
  count: number | undefined
  isError: boolean
}

function describeExternalPages({
  usage,
  saved,
}: {
  usage: InstagramPageUsage
  saved: SavedExternalPages
}) {
  if (saved.count === undefined) {
    return saved.isError
      ? 'não foi possível contar as páginas fora do Instagram'
      : 'contando as páginas fora do Instagram'
  }
  if (saved.count <= usage.used) return `${describeUsage(usage)} fora do Instagram`

  return formatAmount({
    value: saved.count,
    singular: 'página fora do Instagram gravada',
    plural: 'páginas fora do Instagram gravadas',
  })
}

function describePages({
  pages,
  destination,
  savedExternalPages,
}: {
  pages: InstagramCollectionProgress['pages']
  destination: StepDestination
  savedExternalPages: SavedExternalPages
}) {
  if (destination === StepDestination.GROK) return `${describeUsage(pages.grok)} do Grok`

  return `${describeUsage(pages.claudeInstagram)} do Instagram sem login · ${describeExternalPages({ usage: pages.external, saved: savedExternalPages })}`
}

export type StepProgressSummary = {
  usage: string
  awaitingSummary: string | null
  missing: InstagramMissingPart[]
}

export function summarizeStepProgress({
  progress,
  stepNumber,
  destination,
  savedExternalPages,
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
  destination: StepDestination
  savedExternalPages: SavedExternalPages
}): StepProgressSummary | null {
  const step = findStep(progress, stepNumber)
  if (!progress || !step) return null

  const awaitingPosts = countAwaitingPosts({ progress, stepNumber })
  const sessions = step.sessions === 1 ? '1 sessão' : `${step.sessions} sessões`

  return {
    usage: `${sessions} · ${describePages({ pages: progress.pages, destination, savedExternalPages })}`,
    awaitingSummary: describeAwaitingPosts(awaitingPosts),
    missing: step.missing,
  }
}
