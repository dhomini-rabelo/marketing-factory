import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XProfileStatus } from '@/api/models/x-competitor'
import { buildFoundCompetitor, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildIndicator } from '@/pages/x/__tests__/x-util-fixtures'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

describe('aba do concorrente: resumo', () => {
  it('mostra perfil, período, conclusões e os cinco números', async () => {
    const competitor = buildFoundCompetitor({
      summary: [{ claim: 'Vídeo curto rende', useForUs: 'Gravar trechos', evidenceUrls: [] }],
    })
    const { section } = await openXCompetitor(competitor, {
      indicators: [
        buildIndicator({ key: buildXCompetitorKey(NAME, 'medianInteractions'), value: 38.5 }),
      ],
    })
    const summary = section('Resumo')

    expect(summary.getByRole('link', { name: '@tldv' })).toBeInTheDocument()
    expect(summary.getByText(/selo dourado · Coleta completa/)).toBeInTheDocument()
    expect(summary.getByText(/Recentes: 02\/09\/2026 a 01\/12\/2026/)).toBeInTheDocument()
    const chapter = within(screen.getByRole('region', { name: 'Empresas' }))
    expect(chapter.getByText('Vídeo curto rende')).toBeInTheDocument()
    expect(chapter.queryByText(/Gravar trechos/)).not.toBeInTheDocument()
    expect(await summary.findByText('38,5')).toBeInTheDocument()
    expect(summary.getAllByText('não calculado')).toHaveLength(4)
  })

  it('não começa trecho do perfil com o separador, que fica no fim do anterior', async () => {
    const competitor = buildFoundCompetitor()
    const { section } = await openXCompetitor(competitor)
    const summary = section('Resumo')
    const line = summary.getByRole('link', { name: '@tldv' }).closest('p')!
    const parts = Array.from(line.children, (part) => part.textContent!.trim())

    expect(parts.filter((part) => part.startsWith('·'))).toEqual([])
    expect(parts.at(-2)).toMatch(/·$/)
  })

  it('repete a legenda da variação uma vez quando há rodada anterior', async () => {
    const { section } = await openXCompetitor(buildFoundCompetitor(), {
      previousRoundId: 'round-0',
    })

    expect(
      await section('Resumo').findAllByText('entre parênteses, a mudança desde a rodada anterior'),
    ).toHaveLength(1)
  })

  it('diz o motivo quando não há conclusões', async () => {
    const competitor = buildFoundCompetitor({
      limits: { postsSeen: 0, notes: null, missing: [{ field: 'summary', reason: 'Poucos posts' }] },
    })
    const { section } = await openXCompetitor(competitor)

    expect(section('Resumo').getByText('Poucos posts')).toBeInTheDocument()
  })

  it('sem conta mostra como se procurou e o resultado, sem as outras seções', async () => {
    const found = buildFoundCompetitor()
    const { tab } = await openXCompetitor({
      ...found,
      profile: { ...found.profile, status: XProfileStatus.NOT_FOUND },
    })

    expect(tab.getByText('Sem conta no X')).toBeInTheDocument()
    expect(tab.getByText(/site oficial · rodapé do site/)).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Resumo' })).not.toBeInTheDocument()
  })
})
