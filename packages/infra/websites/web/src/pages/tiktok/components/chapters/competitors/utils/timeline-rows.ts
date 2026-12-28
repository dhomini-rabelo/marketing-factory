import type { BrandReading } from '@/pages/tiktok/utils/brand-readings'
import { countWeeklyPosts } from '@/pages/tiktok/utils/weekly-timeline'

export type TimelineRow = { brand: BrandReading; weeklyCounts: (number | null)[] | null }

export function listTimelineRows(brands: BrandReading[]): TimelineRow[] {
  return brands.map((brand) => ({
    brand,
    weeklyCounts:
      brand.measured === null || brand.measured.reading.hasNoVideos
        ? null
        : countWeeklyPosts(brand.measured.reading),
  }))
}

export function findHighestWeek(rows: TimelineRow[]): number {
  return Math.max(0, ...rows.flatMap((row) => row.weeklyCounts?.map((count) => count ?? 0) ?? []))
}
