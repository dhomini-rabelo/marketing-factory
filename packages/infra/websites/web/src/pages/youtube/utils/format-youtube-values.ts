const SECONDS_PER_MINUTE = 60

export function formatDuration(totalSeconds: number): string {
  const roundedSeconds = Math.round(totalSeconds)
  const minutes = Math.floor(roundedSeconds / SECONDS_PER_MINUTE)
  const seconds = roundedSeconds % SECONDS_PER_MINUTE
  return minutes === 0 ? `${seconds} s` : `${minutes} min ${seconds} s`
}

export function buildVideoUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`
}
