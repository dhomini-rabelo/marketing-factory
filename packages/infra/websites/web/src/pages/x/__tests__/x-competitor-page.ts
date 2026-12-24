import { screen, within } from '@testing-library/react'
import type { XCompetitor, XIndicators, XRound } from '@/api/models/x'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { buildRound } from '@/pages/x/__tests__/x-util-fixtures'

export async function openXCompetitor(
  competitor: XCompetitor,
  indicators: Partial<XIndicators> = {},
  round: Partial<XRound> = {},
) {
  const view = renderXRounds([buildRound({ competitors: [competitor], ...round })], {
    indicators: buildIndicators(indicators),
  })
  const tabs = await screen.findByRole('navigation', { name: /concorrentes/ })
  await view.user.click(within(tabs).getByRole('button', { name: new RegExp(`^${NAME}`) }))
  const tab = within(screen.getByRole('region', { name: NAME }))
  const section = (name: string) => within(tab.getByRole('region', { name }))

  return { ...view, tab, section }
}
