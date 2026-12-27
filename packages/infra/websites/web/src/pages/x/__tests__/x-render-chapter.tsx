import type { ReactElement } from 'react'
import type { XRound } from '@/api/models/x'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { buildIndicators, PROJECT_ID } from '@/pages/x/__tests__/x-render-page'
import { XNavigationProvider } from '@/pages/x/components/x-navigation-provider'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'

export function renderXChapter(ui: ReactElement, round: XRound, indicators = buildIndicators()) {
  const value = {
    projectId: PROJECT_ID,
    summary: round,
    round,
    indicators,
    areIndicatorsFailed: false,
  }

  return renderWithProviders(
    <XNavigationProvider>
      <XRoundContext.Provider value={value}>{ui}</XRoundContext.Provider>
    </XNavigationProvider>,
  )
}
