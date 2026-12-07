import { screen } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { SearchPerformancePage } from '@/pages/search-performance/page'
import { buildDefaultRoutes } from '@/pages/seo/__tests__/utils/render-seo-tab'
import { SeoPage } from '@/pages/seo/page'
import { PROJECT_ID } from '@/pages/search-performance/__tests__/search-snapshot-fixtures'

function CurrentLocation() {
  const { pathname, search, hash } = useLocation()
  return <p data-testid="location">{`${pathname}${search}${hash}`}</p>
}

describe('SearchPerformancePage redirect', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  it('goes to the SEO tab at "Site no Google" and keeps the chosen snapshot', async () => {
    mockApi(buildDefaultRoutes())
    renderWithProviders(
      <>
        <CurrentLocation />
        <Routes>
          <Route path="/projects/:projectId/search-performance" element={<SearchPerformancePage />} />
          <Route path="/projects/:projectId/channels/seo" element={<SeoPage />} />
        </Routes>
      </>,
      { initialEntry: `/projects/${PROJECT_ID}/search-performance?snapshot=s2` },
    )

    expect(await screen.findByRole('heading', { level: 1, name: 'SEO' })).toBeInTheDocument()
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
    expect(screen.getByTestId('location')).toHaveTextContent(`/projects/${PROJECT_ID}/channels/seo?snapshot=s2#site-no-google`)
  })
})
