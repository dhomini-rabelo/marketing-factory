import { screen, within } from '@testing-library/react'
import { Route, Routes, useLocation } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { Channel, FindingKind, type ChannelAnalysis } from '@/api/models/channel-analysis'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { buildDefaultRoutes, getRegion, renderSeoTab } from '@/pages/seo/__tests__/utils/render-seo-tab'
import { SeoPage } from '@/pages/seo/page'
import { SEO_PAGE_TABS, type SeoPageTabSlug } from '@/pages/seo/utils/seo-page-tabs'

const SITE_PRICING_ANALYSIS: ChannelAnalysis = {
  channel: Channel.SITE_PRICING,
  partial: false,
  score: 8,
  rationale: 'Todos os concorrentes publicam preço.',
  bestContent: { type: 'Página de preço', evidence: 'Plano grátis.', basis: FindingKind.FACT },
  findings: [],
  collectedAt: '2026-11-19T12:00:00.000Z',
}
const SEO_PATH = '/projects/p1/channels/seo'
const TAB_LABELS = [
  'Calendário',
  'Desempenho dos posts',
  'Planejamento',
  'Site no Google',
  'Palavras-chave',
  'Pesquisa inicial',
  'Pesquisa avançada',
]
const TAB_REGIONS: Record<SeoPageTabSlug, string> = {
  calendario: 'Calendário (blog)',
  desempenho: 'Desempenho dos posts',
  planejamento: 'Planejamento de posts',
  'site-no-google': 'Site no Google',
  'palavras-chave': 'Palavras-chave',
  'pesquisa-inicial': 'Pesquisa inicial',
  'pesquisa-avancada': 'Pesquisa avançada',
}
const TAB_PATHS: Record<SeoPageTabSlug, string> = {
  calendario: SEO_PATH,
  desempenho: `${SEO_PATH}/desempenho`,
  planejamento: `${SEO_PATH}/planejamento`,
  'site-no-google': `${SEO_PATH}/site-no-google`,
  'palavras-chave': `${SEO_PATH}/palavras-chave`,
  'pesquisa-inicial': `${SEO_PATH}/pesquisa-inicial`,
  'pesquisa-avancada': `${SEO_PATH}/pesquisa-avancada`,
}

function CurrentLocation() {
  const { pathname, search } = useLocation()
  return <p data-testid="location">{`${pathname}${search}`}</p>
}

function renderSeoRoute(entry: string) {
  mockApi(buildDefaultRoutes())
  return renderWithProviders(
    <>
      <CurrentLocation />
      <Routes>
        <Route path="/projects/:projectId/channels/seo/:tab?" element={<SeoPage />} />
      </Routes>
    </>,
    { initialEntry: entry },
  )
}

describe('SeoPage tabs', () => {
  it('lists the seven tabs in the order of the page, below the title', () => {
    renderSeoTab()

    const bar = screen.getByRole('navigation', { name: 'Abas de SEO' })
    const title = screen.getByRole('heading', { level: 1, name: 'SEO' })

    expect(within(bar).getAllByRole('link').map((link) => link.textContent)).toEqual(TAB_LABELS)
    expect(SEO_PAGE_TABS.map((tab) => tab.label)).toEqual(TAB_LABELS)
    expect(title.compareDocumentPosition(bar) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(screen.queryByRole('navigation', { name: 'Seções de SEO' })).not.toBeInTheDocument()
  })

  it('opens Calendário on the route without a tab, with that tab marked as the current one', () => {
    renderSeoRoute(SEO_PATH)

    const bar = within(screen.getByRole('navigation', { name: 'Abas de SEO' }))

    expect(screen.getByRole('region', { name: TAB_REGIONS.calendario })).toBeInTheDocument()
    expect(bar.getByRole('link', { name: 'Calendário' })).toHaveAttribute('aria-current', 'page')
    expect(bar.getAllByRole('link').filter((link) => link.getAttribute('aria-current') === 'page')).toHaveLength(1)
  })

  it.each(SEO_PAGE_TABS.map((tab) => [tab.label, tab.slug] as const))(
    'shows only the content of %s on its address, and the content of no other tab',
    (_label, slug) => {
      renderSeoTab({ tab: slug })

      expect(screen.getByRole('region', { name: TAB_REGIONS[slug] })).toBeInTheDocument()
      for (const [otherSlug, otherRegion] of Object.entries(TAB_REGIONS)) {
        if (otherSlug !== slug) expect(screen.queryByRole('region', { name: otherRegion })).not.toBeInTheDocument()
      }
      expect(screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)).toEqual([TAB_REGIONS[slug]])
    },
  )

  it('shows the Site e preço analysis in Pesquisa inicial without its own breadcrumb or title', async () => {
    renderSeoTab({
      tab: 'pesquisa-inicial',
      routes: { [`GET ${API_ROUTES.channels.detail('p1', 'site-pricing')}`]: { body: SITE_PRICING_ANALYSIS } },
    })

    expect(await screen.findByLabelText('Nota 8 de 10')).toBeInTheDocument()
    expect(screen.getByText('Coletado 19 nov')).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Caminho' })).not.toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent)).toEqual(['SEO'])
    expect(screen.queryByRole('heading', { name: 'Site e preço' })).not.toBeInTheDocument()
  })

  it.each(SEO_PAGE_TABS.map((tab) => [tab.label, tab.slug] as const))(
    'links %s to its own address',
    (label, slug) => {
      renderSeoTab()

      const bar = within(screen.getByRole('navigation', { name: 'Abas de SEO' }))

      expect(bar.getByRole('link', { name: label })).toHaveAttribute('href', TAB_PATHS[slug])
    },
  )

  it('changes the address and the content when a tab is clicked, then goes back to Calendário', async () => {
    const { user } = renderSeoRoute(SEO_PATH)
    const bar = within(screen.getByRole('navigation', { name: 'Abas de SEO' }))

    await user.click(bar.getByRole('link', { name: 'Planejamento' }))

    expect(screen.getByTestId('location')).toHaveTextContent(TAB_PATHS.planejamento)
    expect(screen.getByRole('region', { name: TAB_REGIONS.planejamento })).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: TAB_REGIONS.calendario })).not.toBeInTheDocument()
    expect(bar.getByRole('link', { name: 'Planejamento' })).toHaveAttribute('aria-current', 'page')

    await user.click(bar.getByRole('link', { name: 'Calendário' }))

    expect(screen.getByTestId('location')).toHaveTextContent(new RegExp(`${SEO_PATH}$`))
    expect(screen.getByRole('region', { name: TAB_REGIONS.calendario })).toBeInTheDocument()
  })

  it('keeps the query string of the address when it changes tab', async () => {
    const { user } = renderSeoRoute(`${SEO_PATH}/site-no-google?snapshot=s2`)

    await user.click(screen.getByRole('link', { name: 'Palavras-chave' }))

    expect(screen.getByTestId('location')).toHaveTextContent(`${TAB_PATHS['palavras-chave']}?snapshot=s2`)
  })

  it('sends an unknown tab and the Calendário slug to the route without a tab', () => {
    renderSeoRoute(`${SEO_PATH}/nao-existe`)
    expect(screen.getByTestId('location')).toHaveTextContent(new RegExp(`${SEO_PATH}$`))
    expect(screen.getByRole('region', { name: TAB_REGIONS.calendario })).toBeInTheDocument()
  })

  it('sends the explicit Calendário slug to the route without a tab', () => {
    renderSeoRoute(`${SEO_PATH}/calendario`)
    expect(screen.getByTestId('location')).toHaveTextContent(new RegExp(`${SEO_PATH}$`))
  })
})

describe('SeoPage scroll between tabs', () => {
  it('returns to the tab bar only when the tab changes below it, never on the first load', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    const rectangle = vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, -100, 0, 0))

    const { user } = renderSeoRoute(SEO_PATH)

    expect(scrollIntoView).not.toHaveBeenCalled()

    await user.click(screen.getByRole('link', { name: 'Planejamento' }))

    expect(scrollIntoView).toHaveBeenCalledTimes(1)
    rectangle.mockRestore()
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })
})

describe('SeoPage links between tabs', () => {
  it('points the empty keywords to Site no Google', async () => {
    renderSeoTab({ tab: 'palavras-chave' })

    const keywordsLink = await getRegion(TAB_REGIONS['palavras-chave']).findByRole('link', {
      name: 'Gravar o primeiro retrato em Site no Google',
    })

    expect(keywordsLink).toHaveAttribute('href', TAB_PATHS['site-no-google'])
  })

  it('points the empty pages of Desempenho dos posts to Site no Google', async () => {
    renderSeoTab({ tab: 'desempenho' })

    const link = await getRegion(TAB_REGIONS.desempenho).findByRole('link', {
      name: 'Gravar o primeiro retrato em Site no Google',
    })

    expect(link).toHaveAttribute('href', TAB_PATHS['site-no-google'])
  })

  it('points the competitor posts without a round to the collection prompt on top', async () => {
    renderSeoTab({ tab: 'desempenho' })

    const link = await getRegion(TAB_REGIONS.desempenho).findByRole('link', {
      name: 'Ver o prompt da coleta no topo desta tela',
    })
    const panel = await screen.findByRole('region', { name: 'Status da pesquisa e próximo passo' })

    expect(link).toHaveAttribute('href', '#inicio-pesquisa-seo')
    expect(document.getElementById('inicio-pesquisa-seo')).toContainElement(panel)
  })

  it('points the calendar without a document to Planejamento', async () => {
    renderSeoTab()

    const link = await getRegion(TAB_REGIONS.calendario).findByRole('link', { name: 'Gerar o calendário em Planejamento' })

    expect(link).toHaveAttribute('href', TAB_PATHS.planejamento)
  })

  it('opens the tab a link points to when the link is clicked', async () => {
    const { user } = renderSeoRoute(SEO_PATH)

    await user.click(await screen.findByRole('link', { name: 'Gerar o calendário em Planejamento' }))

    expect(screen.getByTestId('location')).toHaveTextContent(TAB_PATHS.planejamento)
    expect(screen.getByRole('region', { name: TAB_REGIONS.planejamento })).toBeInTheDocument()
  })
})
