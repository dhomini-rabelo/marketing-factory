import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { vi } from 'vitest'
import type { XIndicators, XRound } from '@/api/models/x'
import { XCollectionStatus } from '@/api/models/x-competitor'
import {
  XContentLanguage,
  type XCreator,
  XCreatorType,
  type XCreatorsDocument,
  XDisclosure,
  type XCreatorVideo,
  XVideoApproach,
} from '@/api/models/x-round-document'
import { XChapterContext } from '@/pages/x/contexts/x-chapter-context'
import { XNavigationContext } from '@/pages/x/contexts/x-navigation-context'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import { buildIndicators, PROJECT_ID } from './x-render-page'
import { buildRound, buildSummary } from './x-util-fixtures'

export function buildVideo(overrides: Partial<XCreatorVideo> = {}): XCreatorVideo {
  return {
    url: 'https://x.com/ana/status/101',
    publishedAt: '2026-11-01T12:00:00.000Z',
    text: 'Como gravo minhas reuniões',
    tools: ['tl;dv'],
    approach: XVideoApproach.TUTORIAL,
    metrics: { views: null, likes: null, replies: null, reposts: null, bookmarks: null },
    disclosure: XDisclosure.UNCLEAR,
    durationSeconds: null,
    opened: false,
    video: null,
    ...overrides,
  } as XCreatorVideo
}

export function buildCreator(overrides: Partial<XCreator> = {}): XCreator {
  return {
    handle: 'ana',
    profileUrl: 'https://x.com/ana',
    name: null,
    bio: null,
    followers: null,
    followersApproximate: false,
    angle: null,
    typeReason: 'Publica aulas',
    language: XContentLanguage.PT,
    type: XCreatorType.EDUCATOR,
    videos: [buildVideo()],
    ...overrides,
  } as XCreator
}

export function buildCreatorsDocument(
  overrides: Partial<XCreatorsDocument> = {},
): XCreatorsDocument {
  return {
    collectedAt: '2026-12-01T12:00:00.000Z',
    status: XCollectionStatus.COMPLETE,
    searches: [],
    creators: [buildCreator()],
    signals: [],
    summary: [],
    approachNotes: [],
    outOfFilter: [],
    limits: { missing: [] },
    ...overrides,
  } as XCreatorsDocument
}

type RenderSectionOptions = {
  round?: Partial<XRound>
  indicators?: XIndicators
  focusKey?: string
}

export function renderXSection(section: ReactElement, options: RenderSectionOptions = {}) {
  const { round, indicators = buildIndicators(), focusKey = null } = options
  const goTo = vi.fn()
  const view = render(
    <XRoundContext.Provider
      value={{
        projectId: PROJECT_ID,
        summary: buildSummary(),
        round: buildRound({ creators: buildCreatorsDocument(), ...round }),
        indicators,
        areIndicatorsFailed: false,
      }}
    >
      <XNavigationContext.Provider
        value={{
          chapterId: 'creators',
          companyName: null,
          focusTarget:
            focusKey === null ? null : { ...X_CREATORS_DESTINATION, key: focusKey },
          focusRequest: 0,
          openChapter: vi.fn(),
          selectCompany: vi.fn(),
          goTo,
        }}
      >
        <XChapterContext.Provider value="creators">{section}</XChapterContext.Provider>
      </XNavigationContext.Provider>
    </XRoundContext.Provider>,
  )

  return { ...view, goTo, user: userEvent.setup() }
}
