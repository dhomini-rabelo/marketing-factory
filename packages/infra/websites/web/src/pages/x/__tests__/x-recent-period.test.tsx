import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XKeyNumbers } from '@/pages/x/components/competitor/summary/x-key-numbers'
import { XWeeklyRhythm } from '@/pages/x/components/competitor/limits/x-weekly-rhythm'
import { XComparison } from '@/pages/x/components/overview/x-comparison'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { renderXChapter } from './x-render-chapter'
import { buildIndicators } from './x-render-page'
import { buildCompetitor, buildIndicator, buildRound } from './x-util-fixtures'

const NAME = 'tl;dv'
const PERIOD = 'de 27/09/2026 a 26/12/2026'
const RECENT = {
  start: '2026-09-27',
  end: '2026-12-26',
  oldestPostRead: null,
  reachedLimit: false,
  wasInterrupted: false,
  isContinuous: true,
}

const competitor = buildCompetitor({ name: NAME, recent: RECENT })
const indicators = buildIndicators({
  indicators: ['postsPerWeek', 'medianInteractions'].map((path) =>
    buildIndicator({ key: buildXCompetitorKey(NAME, path), value: 0, sample: 0 }),
  ),
})
const round = buildRound({ competitors: [competitor] })

describe('período dos posts recentes no X', () => {
  it('diz o período ao lado do ritmo e do total, na visão geral', () => {
    renderXChapter(<XComparison />, round, indicators)

    const table = screen.getByRole('region', { name: 'Tabela das empresas' })
    expect(within(table).getByText(PERIOD)).toBeInTheDocument()
    expect(screen.getByText(/Posts próprios que entram na conta/)).toHaveTextContent(
      `${NAME} 0, ${PERIOD}. Total: 0.`,
    )
  })

  it('diz o período nos números da empresa e no ritmo', () => {
    renderXChapter(
      <>
        <XKeyNumbers competitor={competitor} />
        <XWeeklyRhythm competitor={competitor} />
      </>,
      round,
      indicators,
    )

    expect(screen.getByText(PERIOD)).toBeInTheDocument()
    expect(
      screen.getByText(`Conta só os posts ${PERIOD}, sem respostas nem reposts.`),
    ).toBeInTheDocument()
  })
})
