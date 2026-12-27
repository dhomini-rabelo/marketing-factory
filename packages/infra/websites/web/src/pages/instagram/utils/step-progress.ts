import {
  InstagramStepStatus,
  type InstagramCollectionProgress,
  type InstagramMissingPart,
  type InstagramPageUsage,
} from '@/api/models/instagram'
import { COLLECTION_STEPS, StepDestination } from '@/pages/instagram/utils/collection-steps'
import { formatAmount } from '@/pages/instagram/utils/format'

export enum StepSituation {
  SAVED = 'saved',
  STOPPED = 'stopped',
  NEXT = 'next',
}

const SHOWN_MISSING_PARTS = 3
const READING_STEP = 2
type StepProgress = InstagramCollectionProgress['steps'][number]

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

export function listStepSituations({
  progress,
  stepNumber,
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
}): StepSituation[] {
  const current = findStep(progress, stepNumber)
  const nextStep = COLLECTION_STEPS.find(
    ({ number }) => findStep(progress, number)?.status !== InstagramStepStatus.DONE,
  )
  const situations: StepSituation[] = []
  const isSaved = current?.status === InstagramStepStatus.DONE
  const isStopped = current?.status === InstagramStepStatus.HALF
  const isNext = nextStep?.number === stepNumber

  if (isSaved) situations.push(StepSituation.SAVED)
  if (isStopped) situations.push(StepSituation.STOPPED)
  if (isNext) situations.push(StepSituation.NEXT)

  return situations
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

function describeMissingPart({ part, reason }: InstagramMissingPart) {
  return `${part} — ${reason.replace(/\.+$/, '')}`
}

function describeMissing({
  step,
  destination,
}: {
  step: StepProgress
  destination: StepDestination
}) {
  const { missing } = step

  if (missing.length === 0) {
    return step.status === InstagramStepStatus.DONE ? 'Nada falta nesta etapa.' : null
  }

  const shown = missing.slice(0, SHOWN_MISSING_PARTS).map(describeMissingPart)
  const hidden = missing.length - shown.length
  const rest = hidden > 0 ? ` e mais ${hidden}` : ''

  return `Falta no ${destination}: ${shown.join('; ')}${rest}.`
}

export type StepProgressSummary = {
  usage: string
  awaitingSummary: string | null
  missingSummary: string | null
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
    missingSummary: describeMissing({ step, destination }),
    missing: step.missing,
  }
}
