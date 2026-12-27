import { countAccounts, type BrandUgc, type UgcVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import { formatShortDay } from '@/pages/channel/tiktok/utils/evidence-labels'
import { toCalendarDate } from '@/pages/channel/tiktok/utils/post-dates'

export type UgcMonth = { key: string; label: string }
export type UgcCount = { videos: number; accounts: number }
export type UgcCalendar = { months: UgcMonth[]; lastDay: number }
export type UgcCoverage = Pick<BrandUgc, 'readDay' | 'searches'>
export type UgcMonthCounts = {
  before: UgcCount | null
  months: (UgcCount | null)[]
  fromReadDayOn: UgcCount
}

const MONTHS_IN_CALENDAR = 6

function readMonthKey(day: number): string {
  return toCalendarDate(day).slice(0, 'YYYY-MM'.length)
}

function describeMonth(year: number, monthIndex: number): UgcMonth {
  const key = new Date(Date.UTC(year, monthIndex)).toISOString().slice(0, 'YYYY-MM'.length)
  const [, monthName] = formatShortDay(`${key}-01`).split(' ')

  return { key, label: `${monthName}/${key.slice(2, 4)}` }
}

function countVideos(videos: UgcVideo[]): UgcCount {
  return { videos: videos.length, accounts: countAccounts(videos) }
}

export function buildUgcCalendar(brands: BrandUgc[]): UgcCalendar | null {
  const readDays = brands.map((brand) => brand.readDay).filter((readDay) => readDay !== null)

  if (readDays.length === 0) return null

  const lastDay = Math.max(...readDays) - 1
  const [year, month] = readMonthKey(lastDay).split('-').map(Number)
  const months = Array.from({ length: MONTHS_IN_CALENDAR }, (_, position) =>
    describeMonth(year, month - MONTHS_IN_CALENDAR + position),
  )

  return { months, lastDay }
}

export function findLastCountedDay({ readDay }: UgcCoverage, { lastDay }: UgcCalendar): number {
  return readDay === null ? lastDay : readDay - 1
}

export function countUgcByMonth(
  videos: UgcVideo[],
  calendar: UgcCalendar,
  coverage: UgcCoverage,
): UgcMonthCounts {
  const { months } = calendar
  const lastDay = findLastCountedDay(coverage, calendar)
  const complete = videos.filter((video) => video.day <= lastDay)

  function countCollected(found: UgcVideo[]): UgcCount | null {
    return found.length === 0 && coverage.searches.length === 0 ? null : countVideos(found)
  }

  return {
    before: countCollected(complete.filter((video) => readMonthKey(video.day) < months[0].key)),
    months: months.map((month) =>
      month.key > readMonthKey(lastDay)
        ? null
        : countCollected(complete.filter((video) => readMonthKey(video.day) === month.key)),
    ),
    fromReadDayOn: countVideos(videos.filter((video) => video.day > lastDay)),
  }
}
