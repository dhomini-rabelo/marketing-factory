import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { TiktokMarket } from '@/api/models/tiktok-round-data'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { OpportunitiesCrossReadingTable } from '@/pages/channel/tiktok/components/chapters/opportunities/opportunities-cross-reading-table'
import { DataTable } from '@/pages/channel/tiktok/components/data-table'
import { StartOffer } from '@/pages/channel/tiktok/components/start-offer'
import { TiktokFrame } from '@/pages/channel/tiktok/components/tiktok-frame'

describe('TikTok em tela estreita', () => {
  it('mantém a página dentro da tela, sem puxá-la para baixo da barra lateral', () => {
    renderWithProviders(
      <TiktokFrame projectId="p1" analysis={undefined} competitors={[]} items={[]}>
        <p>conteúdo</p>
      </TiktokFrame>,
    )

    const page = screen.getByText('conteúdo').parentElement?.parentElement

    expect(page).toHaveClass('max-md:px-3')
    expect(page?.className).not.toMatch(/-ml-|w-screen/)
  })

  it('rola a leitura cruzada dentro da própria tabela em vez de espremer as colunas', () => {
    renderTiktokRound(<OpportunitiesCrossReadingTable market={TiktokMarket.BRAZIL} />)

    const table = screen.getByRole('table', { name: 'Leitura cruzada Brasil' })

    expect(table.closest('.min-w-\\[760px\\]')).not.toBeNull()
    expect(table.closest('.overflow-x-auto')).not.toBeNull()
  })

  it('reserva largura para cada coluna de qualquer tabela e rola só dentro dela', () => {
    renderWithProviders(
      <DataTable label="Estudos" columns={[{ label: 'Medida', width: 200 }, { label: 'Resultado' }, { label: 'Amostra' }]}>
        <tr />
      </DataTable>,
    )

    const table = screen.getByRole('table', { name: 'Estudos' })

    expect(table).toHaveClass('max-md:min-w-[var(--table-min-width)]')
    expect(table.style.getPropertyValue('--table-min-width')).toBe('460px')
    expect(table.parentElement).toHaveClass('max-md:overflow-x-auto')
  })

  it('empilha a oferta do começo em uma coluna só', () => {
    renderWithProviders(<StartOffer />)

    const offer = screen.getByRole('heading', { name: /Ao terminar a primeira rodada/ }).parentElement?.parentElement

    expect(offer).toHaveClass('max-md:grid-cols-[minmax(0,1fr)]')
  })
})
