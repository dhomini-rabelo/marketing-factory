import { describe, expect, it } from 'vitest'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import {
  makeTiktokPages,
  makeTiktokPost,
  makeTiktokProfile,
  makeTiktokSavedPage,
  makeVideoId,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { readProfile } from '@/pages/channel/tiktok/utils/profile-reading'
import { countWeekdays, findWeekdayPeriod } from '@/pages/channel/tiktok/utils/weekday-counts'

function countPublishedAt(...instants: string[]) {
  const study = makeTiktokPages({
    pages: [makeTiktokSavedPage({ readAt: '2026-12-24T23:50:00-03:00' })],
    posts: instants.map((instant) =>
      makeTiktokPost({ videoId: makeVideoId(instant), seenIn: [1] }),
    ),
  })
  const reading = readProfile(study, makeTiktokProfile())

  if (reading === null) throw new Error('The profile has no reading')

  return countWeekdays(reading)
}

describe('countWeekdays', () => {
  it('counts the videos of tl;dv from Monday to Sunday', () => {
    const study = makeMeasuredPages()
    const reading = readProfile(study, study.profiles[0])

    if (reading === null) throw new Error('The profile has no reading')

    const weekdays = countWeekdays(reading)

    expect(weekdays.map((weekday) => weekday.count)).toEqual([9, 9, 5, 15, 10, 0, 0])
    expect(weekdays.map((weekday) => weekday.label)).toEqual([
      'seg',
      'ter',
      'qua',
      'qui',
      'sex',
      'sáb',
      'dom',
    ])
  })

  it('keeps a post of late Sunday night in Brasília on Sunday', () => {
    const weekdays = countPublishedAt('2026-12-20T23:30:00-03:00')

    expect(weekdays.find((weekday) => weekday.name === 'domingo')?.count).toBe(1)
    expect(weekdays.find((weekday) => weekday.name === 'segunda-feira')?.count).toBe(0)
  })

  it('leaves an old pinned video out of the weekdays and of the period', () => {
    const study = makeTiktokPages({
      pages: [makeTiktokSavedPage({ readAt: '2026-12-24T23:50:00-03:00' })],
      posts: [
        makeTiktokPost({ videoId: makeVideoId('2026-12-23T12:00:00-03:00'), seenIn: [1] }),
        makeTiktokPost({
          videoId: makeVideoId('2026-05-01T12:00:00-03:00'),
          seenIn: [1],
          pinned: true,
        }),
      ],
    })
    const reading = readProfile(study, makeTiktokProfile({ videoTotal: 100 }))

    if (reading === null) throw new Error('The profile has no reading')

    const period = findWeekdayPeriod(reading)

    expect(countWeekdays(reading).map((weekday) => weekday.count)).toEqual([0, 0, 1, 0, 0, 0, 0])
    expect(period?.count).toBe(1)
    expect(period?.firstDay).toBe(period?.lastDay)
  })

  it('leaves out a post of the day of the reading', () => {
    const weekdays = countPublishedAt('2026-12-23T12:00:00-03:00', '2026-12-24T12:00:00-03:00')

    expect(weekdays.map((weekday) => weekday.count)).toEqual([0, 0, 1, 0, 0, 0, 0])
  })
})
