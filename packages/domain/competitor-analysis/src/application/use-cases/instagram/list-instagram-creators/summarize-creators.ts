import type { InstagramDescribedCreator } from '@domain/competitor-analysis/application/use-cases/instagram/list-instagram-creators/describe-creator'
import { calculateMedian } from '@domain/competitor-analysis/application/utils/calculate-median'
import { InstagramLanguage } from '@domain/competitor-analysis/enterprise/entities/instagram-profile'

const MINIMUM_MEASURED_CREATORS = 5
const NORMAL = 1

export type InstagramCreatorLanguageSummary = {
  language: InstagramLanguage
  total: number
  measured: number
  medianViews: number | null
  aboveNormal: number | null
  belowNormal: number | null
  withoutResult: number | null
  withConnection: number | null
}

export function summarizeInstagramCreators(
  creators: InstagramDescribedCreator[],
): InstagramCreatorLanguageSummary[] {
  const inLibrary = creators.filter(({ isInLibrary }) => isInLibrary)

  return Object.values(InstagramLanguage).flatMap((language) => {
    const ofLanguage = inLibrary.filter(({ creator }) => creator.language === language)

    return ofLanguage.length === 0 ? [] : [summarizeLanguage(language, ofLanguage)]
  })
}

function summarizeLanguage(
  language: InstagramLanguage,
  creators: InstagramDescribedCreator[],
): InstagramCreatorLanguageSummary {
  const medians = creators.flatMap(({ habitualViews }) =>
    habitualViews ? [habitualViews.median] : [],
  )
  const counted = { language, total: creators.length, measured: medians.length }

  if (medians.length < MINIMUM_MEASURED_CREATORS) {
    return {
      ...counted,
      medianViews: null,
      aboveNormal: null,
      belowNormal: null,
      withoutResult: null,
      withConnection: null,
    }
  }

  const results = creators.map(readResult)

  return {
    ...counted,
    medianViews: calculateMedian(medians),
    aboveNormal: results.filter((result) => result !== null && result > NORMAL).length,
    belowNormal: results.filter((result) => result !== null && result < NORMAL).length,
    withoutResult: results.filter((result) => result === null).length,
    withConnection: creators.filter(({ creator }) => (creator.connections?.length ?? 0) > 0).length,
  }
}

function readResult({ videos }: InstagramDescribedCreator): number | null {
  const measured = videos.flatMap(({ timesNormal }) => (timesNormal === null ? [] : [timesNormal]))

  return measured.length === 0 ? null : calculateMedian(measured)
}
