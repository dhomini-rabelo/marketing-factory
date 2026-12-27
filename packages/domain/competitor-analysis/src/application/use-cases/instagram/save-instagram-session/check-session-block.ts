import { InstagramBlockMismatchError } from '@domain/competitor-analysis/application/errors/instagram-block-mismatch-error'
import { InstagramBlockTruncatedError } from '@domain/competitor-analysis/application/errors/instagram-block-truncated-error'
import type { InstagramSessionBlock } from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/instagram-session-block'
import {
  InstagramCollection,
  InstagramOpenedBy,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

export const INSTAGRAM_FIRST_STEP = 1

interface Input {
  collection: InstagramCollection
  step: number
  number: number
  block: InstagramSessionBlock
}

export function checkSessionBlock(input: Input): void {
  assertCompleteBlock(input.block)
  assertExpectedBlock(input)
}

function assertCompleteBlock(block: InstagramSessionBlock): void {
  const declared = block.recordCount ?? null
  const received = block.records.length
  const isTruncated = declared !== received || block.end !== true

  if (isTruncated) {
    throw new InstagramBlockTruncatedError(declared, received)
  }
}

function assertExpectedBlock({ collection, step, number, block }: Input): void {
  const isSamePath = block.step === step && block.session === number

  if (!isSamePath || !hasExpectedDate({ collection, step, block })) {
    throw new InstagramBlockMismatchError()
  }
}

function hasExpectedDate(input: Omit<Input, 'number'>): boolean {
  const { stepOneStartedAt, openedBy } = input.collection.props
  const isOpenedByExternalPages = openedBy === InstagramOpenedBy.EXTERNAL_PAGES
  const isFirstStepOfExternalPages =
    input.step === INSTAGRAM_FIRST_STEP && isOpenedByExternalPages
  const setsFirstStepDate = isFirstStepOfExternalPages && stepOneStartedAt === null
  const blockDate = new Date(input.block.collectionStartedAt).getTime()

  return setsFirstStepDate || listExpectedDates(input).some((date) => date.getTime() === blockDate)
}

function listExpectedDates({ collection, step }: Omit<Input, 'number' | 'block'>): Date[] {
  const { startedAt, stepOneStartedAt, openedBy } = collection.props
  const isFirstStep = step === INSTAGRAM_FIRST_STEP

  if (!isFirstStep || stepOneStartedAt === null) {
    return [startedAt]
  }

  const acceptsCollectionDate = openedBy === InstagramOpenedBy.EXTERNAL_PAGES

  return acceptsCollectionDate ? [stepOneStartedAt, startedAt] : [stepOneStartedAt]
}
