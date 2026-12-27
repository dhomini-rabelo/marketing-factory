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
  const picker = await screen.findByRole('group', { name: 'Empresa' })
  await view.user.click(within(picker).getByRole('button', { name: new RegExp(`^${NAME}`) }))
  const chapter = within(screen.getByRole('region', { name: 'Empresas' }))

  for (const part of chapter.queryAllByRole('button', { expanded: false })) {
    if (part.parentElement?.id.startsWith('x-empresas-')) {
      await view.user.click(part)
    }
  }

  const tab = within(chapter.getByRole('region', { name: NAME }))
  const section = (name: string) => within(tab.getByRole('region', { name }))

  return { ...view, tab, section }
}
