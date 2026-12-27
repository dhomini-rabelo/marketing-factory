import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describePeriod,
  describeUnreadWindow,
} from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount, formatDay, formatNumber } from '@/pages/channel/tiktok/utils/number-format'
import { toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import type { PostWindow } from '@/pages/channel/tiktok/utils/posting-rhythm'
import type { ProfileReading } from '@/pages/channel/tiktok/utils/profile-reading'

export type RhythmTile = { label: string; value: string; detail?: string }

const NO_NUMBER = 'sem número'

function describeWindowTile(
  label: string,
  window: PostWindow,
  reading: ProfileReading,
): RhythmTile {
  const value =
    window.count === null
      ? describeUnreadWindow(reading)
      : formatCount(window.count, 'vídeo', 'vídeos')

  return { label, value, detail: describePeriod(window) }
}

function describeWeeklyTile({ rhythm }: MeasuredProfile): RhythmTile {
  const label = 'Por semana'

  if (rhythm.postsPerWeek === null) return { label, value: NO_NUMBER }

  return {
    label,
    value: formatNumber(rhythm.postsPerWeek),
    detail: `post em ${rhythm.weeksWithPost} de 12 semanas`,
  }
}

function describeLastPostTile({ rhythm }: MeasuredProfile): RhythmTile {
  const label = 'Último post'

  if (rhythm.lastPost === null || rhythm.daysWithoutPost === null) {
    return { label, value: NO_NUMBER }
  }

  const value = formatDay(rhythm.lastPost.day)

  if (rhythm.daysWithoutPost === 0) return { label, value }

  return {
    label,
    value,
    detail: formatCount(
      rhythm.daysWithoutPost,
      'dia completo sem post',
      'dias completos sem post',
    ),
  }
}

function describePauseTile({ rhythm }: MeasuredProfile): RhythmTile {
  const label = 'Maior pausa entre dois posts'

  if (rhythm.longestPause === null) return { label, value: NO_NUMBER }

  return {
    label,
    value: formatCount(rhythm.longestPause.days, 'dia', 'dias'),
    detail: `até ${formatDay(toBrazilDay(rhythm.longestPause.endedAt))}`,
  }
}

export function listRhythmTiles(measured: MeasuredProfile): RhythmTile[] {
  const { reading, rhythm } = measured

  return [
    describeWindowTile('Em 28 dias', rhythm.last28Days, reading),
    describeWindowTile('Em 84 dias', rhythm.last84Days, reading),
    describeWeeklyTile(measured),
    describeLastPostTile(measured),
    describePauseTile(measured),
  ]
}
