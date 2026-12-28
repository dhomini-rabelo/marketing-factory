export const SECONDS_PER_DAY = 86_400
const BRAZIL_OFFSET_SECONDS = 10_800
const MILLISECONDS_PER_SECOND = 1000
const VIDEO_ID_TIME_SHIFT = 32n

export function readPostSeconds(videoId: string): number {
  return Number(BigInt(videoId) >> VIDEO_ID_TIME_SHIFT)
}

export function readInstantSeconds(instant: string): number {
  return Date.parse(instant) / MILLISECONDS_PER_SECOND
}

export function toBrazilDay(seconds: number): number {
  return Math.floor((seconds - BRAZIL_OFFSET_SECONDS) / SECONDS_PER_DAY)
}

export function toCalendarDate(day: number): string {
  const midnight = new Date(day * SECONDS_PER_DAY * MILLISECONDS_PER_SECOND)

  return midnight.toISOString().slice(0, 'YYYY-MM-DD'.length)
}
