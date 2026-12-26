import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  type XCompetitor,
  type XIndicators,
  XMentionGroup,
  type XMentionIndicator,
  XStage,
  XStageStatus,
} from '@/api/models/x'
import { type XMention, XMentionStance } from '@/api/models/x-competitor'
import { type XIndicator, XIndicatorUnit } from '@/api/models/x-indicators'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { buildFoundCompetitor, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { buildIndicators, PROJECT_ID } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildStages } from '@/pages/x/__tests__/x-util-fixtures'
import { XMentionsChapter } from '@/pages/x/components/chapters/mentions/x-mentions-chapter'
import { XNavigationProvider } from '@/pages/x/components/x-navigation-provider'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

export type ReadingEntry = [XMentionGroup, Partial<XMention>?]

export function buildReadingCompany(
  name: string,
  start: number,
  entries: ReadingEntry[],
  overrides: Partial<XCompetitor> = {},
) {
  const mentions: XMention[] = entries.map(([, mention], index) => ({
    url: postUrl(start + index),
    publishedAt: `2026-11-${String(28 - index).padStart(2, '0')}T12:00:00.000Z`,
    text: `Mencao ${start + index}.`,
    textPt: null,
    language: 'en',
    stance: XMentionStance.NEUTRAL,
    rivals: [],
    metrics: { views: 100, likes: 1, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    speaker: null,
    switch: null,
    brandResponse: null,
    eventId: null,
    ...mention,
  }))
  const competitor = buildFoundCompetitor({ name, mentions, ...overrides })
  const groups: XMentionIndicator[] = entries.map(([group], index) => ({
    competitor: name,
    url: mentions[index].url,
    group,
  }))

  return { competitor, groups }
}

export function reputationStages(status: XStageStatus) {
  return { ...buildStages(XStageStatus.DONE), [XStage.REPUTATION]: status }
}

export function countIndicator(company: string, key: string, value: number | null): XIndicator {
  return {
    key: buildXCompetitorKey(company, `mentions/${key}`),
    value,
    unit: XIndicatorUnit.COUNT,
    sample: 0,
    note: null,
    previous: null,
  }
}

export function openReading(
  companies: ReturnType<typeof buildReadingCompany>[],
  indicators: XIndicator[] = [],
  areIndicatorsFailed = false,
) {
  const round = buildRound({ competitors: companies.map((company) => company.competitor) })
  const loaded: XIndicators = buildIndicators({
    mentions: companies.flatMap((company) => company.groups),
    indicators,
  })

  renderWithProviders(
    <XNavigationProvider>
      <XRoundContext.Provider
        value={{
          projectId: PROJECT_ID,
          summary: round,
          round,
          indicators: areIndicatorsFailed ? undefined : loaded,
          areIndicatorsFailed,
        }}
      >
        <XMentionsChapter />
      </XRoundContext.Provider>
    </XNavigationProvider>,
  )

  return userEvent.setup()
}

export const chapter = () => within(screen.getByRole('region', { name: 'O que falam' }))
export const group = (name: string) => within(chapter().getByRole('region', { name }))
export const cards = (name: string) =>
  group(name)
    .queryAllByRole('list', { name: 'Menções' })
    .flatMap((list) => Array.from(list.children) as HTMLElement[])
