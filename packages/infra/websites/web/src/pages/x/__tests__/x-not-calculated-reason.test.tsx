import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XStage, XStageStatus } from '@/api/models/x'
import { XIndicatorNote } from '@/api/models/x-indicators'
import { buildFoundCompetitor, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicator, buildStages } from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const median = buildIndicator({
  key: buildXCompetitorKey(NAME, 'medianViews'),
  value: null,
  note: XIndicatorNote.NOT_CALCULATED,
})

describe('empresas: por que a mediana não foi calculada', () => {
  it('diz que faltam posts quando a leitura terminou sem motivo gravado', async () => {
    const competitor = buildFoundCompetitor({
      stages: buildStages(XStageStatus.DONE),
    })
    const { section } = await openXCompetitor(competitor, {
      indicators: [median],
    })

    expect(
      await section('Resumo').findByText(/^Medianas não calculadas: Faltam posts próprios/),
    ).toBeVisible()
  })

  it('usa o motivo gravado pela coleta', async () => {
    const competitor = buildFoundCompetitor({
      stages: buildStages(XStageStatus.DONE, {
        [XStage.RECENT]: XStageStatus.DONE,
      }),
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'recent', reason: 'A conta não publicou' }],
      },
    })
    const { section } = await openXCompetitor(competitor, {
      indicators: [median],
    })

    expect(
      await section('Resumo').findByText('Medianas não calculadas: A conta não publicou'),
    ).toBeVisible()
    expect(
      within(screen.getByRole('region', { name: 'Empresas' })).queryByText(/Faltam posts/),
    ).not.toBeInTheDocument()
  })
})
