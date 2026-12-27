import {
  InstagramStepStatus,
  type InstagramCollectionProgress,
  type InstagramMissingPart,
  type InstagramPageUsage,
} from '@/api/models/instagram'
import { COLLECTION_STEPS, StepDestination } from '@/pages/instagram/utils/collection-steps'
import { formatAmount } from '@/pages/instagram/utils/format'
import { RESEARCH_QUESTION_COUNT } from '@/pages/instagram/utils/research-questions'

export enum StepSituation {
  SAVED = 'saved',
  SAVED_WHAT_FITS = 'saved-what-fits',
  STOPPED = 'stopped',
  NEXT = 'next',
}

const SHOWN_MISSING_PARTS = 3
const UNSAVED_PART = 'respostas'
const READING_STEP = 2
const SAVED_WHAT_FITS_SUMMARY = `O app ainda não guarda as ${RESEARCH_QUESTION_COUNT} respostas, os comentários e o conteúdo das páginas de fora. Eles ficam em uma pasta no seu computador.`

type StepProgress = InstagramCollectionProgress['steps'][number]

function findStep(progress: InstagramCollectionProgress | null, stepNumber: number) {
  return progress?.steps.find((step) => step.step === stepNumber)
}

function listMissingReadings(missing: InstagramMissingPart[]) {
  return missing.filter(({ part }) => part !== UNSAVED_PART)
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

function hasSavedWhatFits({
  step,
  awaitingPosts,
}: {
  step: StepProgress | undefined
  awaitingPosts: number
}) {
  if (!step || awaitingPosts > 0) return false

  const isHalf = step.status === InstagramStepStatus.HALF
  const hasMissingParts = step.missing.length > 0
  const hasMissingReadings = listMissingReadings(step.missing).length > 0

  return isHalf && hasMissingParts && !hasMissingReadings
}

export function listStepSituations({
  progress,
  stepNumber,
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
}): StepSituation[] {
  const current = findStep(progress, stepNumber)
  const nextStep = COLLECTION_STEPS.find((collectionStep) => {
    const step = findStep(progress, collectionStep.number)
    const awaitingPosts = countAwaitingPosts({ progress, stepNumber: collectionStep.number })
    return (
      step?.status !== InstagramStepStatus.DONE && !hasSavedWhatFits({ step, awaitingPosts })
    )
  })
  const situations: StepSituation[] = []
  const isSaved = current?.status === InstagramStepStatus.DONE
  const isSavedWhatFits = hasSavedWhatFits({
    step: current,
    awaitingPosts: countAwaitingPosts({ progress, stepNumber }),
  })
  const isStopped = current?.status === InstagramStepStatus.HALF && !isSavedWhatFits
  const isNext = nextStep?.number === stepNumber

  if (isSaved) situations.push(StepSituation.SAVED)
  if (isSavedWhatFits) situations.push(StepSituation.SAVED_WHAT_FITS)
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

  return `${describeUsage(pages.claudeInstagram)} do Instagram sem login · ${describeUsage(pages.external)} fora do Instagram`
}

function describeMissingPart({ part, reason }: InstagramMissingPart) {
  return `${part} — ${reason.replace(/\.+$/, '')}`
}

function describeMissing({
  step,
  destination,
  awaitingPosts,
}: {
  step: StepProgress
  destination: StepDestination
  awaitingPosts: number
}) {
  if (hasSavedWhatFits({ step, awaitingPosts })) return SAVED_WHAT_FITS_SUMMARY

  const missing = listMissingReadings(step.missing)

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
}: {
  progress: InstagramCollectionProgress | null
  stepNumber: number
  destination: StepDestination
}): StepProgressSummary | null {
  const step = findStep(progress, stepNumber)
  if (!progress || !step) return null

  const awaitingPosts = countAwaitingPosts({ progress, stepNumber })
  const sessions = step.sessions === 1 ? '1 sessão' : `${step.sessions} sessões`

  return {
    usage: `${sessions} · ${describePages({ pages: progress.pages, destination })}`,
    awaitingSummary: describeAwaitingPosts(awaitingPosts),
    missingSummary: describeMissing({ step, destination, awaitingPosts }),
    missing: listMissingReadings(step.missing),
  }
}
