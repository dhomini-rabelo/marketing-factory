import {
  InstagramStepStatus,
  type InstagramCollectionProgress,
  type InstagramMissingPart,
  type InstagramPageUsage,
} from '@/api/models/instagram'
import { COLLECTION_STEPS, StepDestination } from '@/pages/instagram/utils/collection-steps'

export enum StepSituation {
  SAVED = 'saved',
  STOPPED = 'stopped',
  NEXT = 'next',
}

const SHOWN_MISSING_PARTS = 3

function findStep(progress: InstagramCollectionProgress | null, stepNumber: number) {
  return progress?.steps.find((step) => step.step === stepNumber)
}

export function listStepSituations({
  progress,
  stepNumber,
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
}): StepSituation[] {
  const status = findStep(progress, stepNumber)?.status
  const nextStep = COLLECTION_STEPS.find(
    (step) => findStep(progress, step.number)?.status !== InstagramStepStatus.DONE,
  )
  const situations: StepSituation[] = []
  const isSaved = status === InstagramStepStatus.DONE
  const isStopped = status === InstagramStepStatus.HALF
  const isNext = nextStep?.number === stepNumber

  if (isSaved) situations.push(StepSituation.SAVED)
  if (isStopped) situations.push(StepSituation.STOPPED)
  if (isNext) situations.push(StepSituation.NEXT)

  return situations
}

function describeUsage({ used, limit }: InstagramPageUsage) {
  return `${used} de ${limit} páginas`
}

function describePages({
  pages,
  destination,
}: {
  pages: InstagramCollectionProgress['pages']
  destination: StepDestination
}) {
  if (destination === StepDestination.GROK) return `${describeUsage(pages.grok)} do Grok`

  return `${describeUsage(pages.claudeInstagram)} sem login · ${describeUsage(pages.external)} fora do Instagram`
}

function describeMissing({
  missing,
  status,
  destination,
}: {
  missing: InstagramMissingPart[]
  status: InstagramStepStatus
  destination: StepDestination
}) {
  if (missing.length === 0) {
    return status === InstagramStepStatus.DONE ? 'Nada falta nesta etapa.' : null
  }

  const shown = missing.slice(0, SHOWN_MISSING_PARTS).map(({ part }) => part)
  const hidden = missing.length - shown.length
  const rest = hidden > 0 ? ` e mais ${hidden}` : ''

  return `Falta no ${destination}: ${shown.join(', ')}${rest}.`
}

export type StepProgressSummary = {
  usage: string
  missingSummary: string | null
  missing: InstagramMissingPart[]
}

export function summarizeStepProgress({
  progress,
  stepNumber,
  destination,
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
  destination: StepDestination
}): StepProgressSummary | null {
  const step = findStep(progress, stepNumber)
  if (!progress || !step) return null

  const sessions = step.sessions === 1 ? '1 sessão' : `${step.sessions} sessões`

  return {
    usage: `${sessions} · ${describePages({ pages: progress.pages, destination })}`,
    missingSummary: describeMissing({ missing: step.missing, status: step.status, destination }),
    missing: step.missing,
  }
}
