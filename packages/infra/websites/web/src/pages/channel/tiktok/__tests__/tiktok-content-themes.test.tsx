import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { TiktokContentStudy } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokRoundData,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { ContentThemesParts } from '@/pages/channel/tiktok/components/chapters/content/content-themes-parts'

function makeData(content: Partial<TiktokContentStudy> = {}) {
  return { content: { ...makeTiktokRoundData().content, ...content } }
}

function getPart(name: string) {
  return screen.getByRole('heading', { level: 3, name }).closest('div[id]') as HTMLElement
}

describe('TikTok content chapter, short reading', () => {
  it('says for each market what the round suggests and what it cannot conclude', () => {
    renderTiktokRound(<ContentThemesParts />, { data: makeData() })

    const brazil = within(screen.getByRole('region', { name: 'Leitura do mercado: Brasil' }))
    expect(brazil.getByText('leitura do Claude')).toBeInTheDocument()
    expect(brazil.getByText('suggests in Brazil')).toBeInTheDocument()
    expect(brazil.getByText('cannot conclude in Brazil')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Leitura do mercado: Exterior' })).toHaveTextContent('suggests abroad')
    expect(getPart('Leitura curta').id).toBe('leitura')
    expect(getPart('Leitura curta')).not.toHaveTextContent('inventados')
  })

  it('marks the reading as example when it was written over invented items', () => {
    renderTiktokRound(<ContentThemesParts />, {
      data: makeData({ ads: [makeTiktokAd({ evidence: makeTiktokAnnotationEvidence({ example: true }) })] }),
    })

    expect(getPart('Leitura curta')).toHaveTextContent('leitura escrita sobre anúncios e vídeos inventados')
  })
})
