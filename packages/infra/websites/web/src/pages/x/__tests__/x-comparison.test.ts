import { describe, expect, it } from 'vitest'
import { XProfileStatus, XSignalKind, type XPost, type XSignal } from '@/api/models/x-competitor'
import type { XPostIndicator } from '@/api/models/x-indicators'
import { buildCompetitor, buildIndicator } from '@/pages/x/__tests__/x-util-fixtures'
import { describeXAccountGap } from '@/pages/x/utils/x-account-gap'
import {
  findBestOpening,
  findBestYearPostUrl,
  findMainComplaintTopic,
} from '@/pages/x/utils/x-comparison'

describe('findMainComplaintTopic', () => {
  it('counts only complaints and questions and breaks a tie alphabetically', () => {
    const signals = [
      { topic: 'Preço', kind: XSignalKind.PRAISE },
      { topic: 'Preço', kind: XSignalKind.PRAISE },
      { topic: 'Idioma', kind: XSignalKind.QUESTION },
      { topic: 'Bot', kind: XSignalKind.COMPLAINT },
    ] as XSignal[]

    expect(findMainComplaintTopic(signals)).toBe('Bot')
  })

  it('joins the same topic written with another case or spacing', () => {
    const signals = [
      { topic: 'Bot', kind: XSignalKind.COMPLAINT },
      { topic: 'Preço', kind: XSignalKind.COMPLAINT },
      { topic: ' preço ', kind: XSignalKind.QUESTION },
    ] as XSignal[]

    expect(findMainComplaintTopic(signals)).toBe('Preço')
  })

  it('has no topic without complaint or question', () => {
    expect(findMainComplaintTopic([])).toBeNull()
  })
})

describe('findBestYearPostUrl', () => {
  it('breaks a tie of interactions with the newest post', () => {
    const postIndicators = [
      { competitor: 'Fathom', url: 'old', interactions: 9, quarterRank: 1 },
      { competitor: 'Fathom', url: 'new', interactions: 9, quarterRank: 1 },
      { competitor: 'Otter', url: 'other', interactions: 50, quarterRank: 1 },
    ] as XPostIndicator[]
    const posts = [
      { url: 'old', publishedAt: '2026-01-01' },
      { url: 'new', publishedAt: '2026-05-01' },
    ] as XPost[]

    const url = findBestYearPostUrl({ competitorName: 'Fathom', postIndicators, posts })

    expect(url).toBe('new')
  })
})

describe('findBestOpening', () => {
  it('has no opening when the indicator has no value', () => {
    const indicator = buildIndicator({
      key: 'competitor/Fathom/group/opening/demo/yield',
      value: null,
    })

    expect(findBestOpening([indicator], 'Fathom')).toBeNull()
  })
})

describe('describeXAccountGap', () => {
  it('has no gap for a found account', () => {
    const competitor = buildCompetitor()
    competitor.profile.status = XProfileStatus.FOUND

    expect(describeXAccountGap(competitor)).toBeNull()
  })
})
