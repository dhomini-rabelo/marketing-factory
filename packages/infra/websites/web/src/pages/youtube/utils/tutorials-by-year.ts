import type { YoutubeLanguage, YoutubeThirdPartyVideo } from '@/api/models/youtube-research'

export type TutorialStats = { videos: number; medianViews: number | null }

export type TutorialPeriod = { label: string; portuguese: TutorialStats; english: TutorialStats }

function buildPeriods(collectionYear: number) {
  const oldestYear = collectionYear - 2

  return [
    { label: `Antes de ${oldestYear}`, includes: (year: number) => year < oldestYear },
    ...[oldestYear, collectionYear - 1, collectionYear].map((periodYear) => ({
      label: String(periodYear),
      includes: (year: number) => year === periodYear,
    })),
  ]
}

function readMedian(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((first, second) => first - second)
  const middle = (sorted.length - 1) / 2
  return (sorted[Math.floor(middle)]! + sorted[Math.ceil(middle)]!) / 2
}

export function readTutorialsByYear(videos: YoutubeThirdPartyVideo[], collectionYear: number): TutorialPeriod[] {
  const tutorials = videos.filter((video) => video.type === 'tutorial')

  return buildPeriods(collectionYear).map(({ label, includes }) => {
    const ofPeriod = tutorials.filter((video) => video.publishedAt !== null && includes(Number(video.publishedAt.slice(0, 4))))
    const readStats = (language: YoutubeLanguage): TutorialStats => {
      const views = ofPeriod.filter((video) => video.language === language).map((video) => video.views)
      return { videos: views.length, medianViews: readMedian(views) }
    }
    return { label, portuguese: readStats('pt'), english: readStats('en') }
  }).filter((period) => period.portuguese.videos + period.english.videos > 0)
}
