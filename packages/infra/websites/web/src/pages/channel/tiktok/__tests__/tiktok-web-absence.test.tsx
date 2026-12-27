import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { makeTiktokRoundData } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { ChannelSection } from '@/pages/channel/tiktok/components/chapters/channel/channel-section'
import { CustomersSection } from '@/pages/channel/tiktok/components/chapters/customers/customers-section'
import { MarketSection } from '@/pages/channel/tiktok/components/chapters/market/market-section'
import { SummarySection } from '@/pages/channel/tiktok/components/chapters/summary/summary-section'
import {
  NO_PAGE_OPENED,
  NOT_FOUND_IN_OPENED_PAGES,
} from '@/pages/channel/tiktok/utils/describe-web-absence'

const base = makeTiktokRoundData()
const emptied = {
  summary: { opening: null, conclusions: [], explanation: null },
  market: { opening: null, usage: [], sizes: [], alternatives: [], rules: [] },
  channel: { opening: null, measures: [], reach: [], trending: [], cases: [] },
  customers: { opening: null, points: [], vocabulary: [], blockers: [] },
}

describe('TikTok chapters with nothing from the web', () => {
  it.each([
    ['Resumo', <SummarySection />],
    ['Mercado', <MarketSection />],
    ['Canal', <ChannelSection />],
    ['Clientes', <CustomersSection />],
  ])('says in %s that nothing was collected when no page was opened', (_, section) => {
    renderTiktokRound(section, { data: { ...emptied, web: { ...base.web, pages: [] } } })

    expect(screen.getAllByText(new RegExp(NO_PAGE_OPENED)).length).toBeGreaterThan(0)
    expect(screen.queryByText(new RegExp(NOT_FOUND_IN_OPENED_PAGES))).not.toBeInTheDocument()
    expect(screen.queryByText('sem frase brasileira achada')).not.toBeInTheDocument()
  })

  it.each([
    ['Resumo', <SummarySection />],
    ['Mercado', <MarketSection />],
    ['Canal', <ChannelSection />],
    ['Clientes', <CustomersSection />],
  ])('says in %s that the opened pages did not have it', (_, section) => {
    renderTiktokRound(section, { data: emptied })

    expect(screen.getAllByText(new RegExp(NOT_FOUND_IN_OPENED_PAGES)).length).toBeGreaterThan(0)
    expect(screen.queryByText(new RegExp(NO_PAGE_OPENED))).not.toBeInTheDocument()
  })
})
