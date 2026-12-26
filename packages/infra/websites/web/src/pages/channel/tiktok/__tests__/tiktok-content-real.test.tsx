import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import {
  TiktokCertainty,
  TiktokEvidenceMarket,
  TiktokOpeningKind,
  TiktokVideoGroup,
  TiktokYesNo,
  type TiktokContentStudy,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokDescribedVideo,
  makeTiktokRoundData,
  makeTiktokStudy,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { ContentRealParts } from '@/pages/channel/tiktok/components/chapters/content/content-real-parts'
import { ContentSection } from '@/pages/channel/tiktok/components/chapters/content/content-section'

function makeData(content: Partial<TiktokContentStudy>) {
  return { content: { ...makeTiktokRoundData().content, describedVideos: [], studies: [], studyWarnings: [], ...content } }
}

function getPart(name: string) {
  return screen.getByRole('heading', { level: 3, name }).closest('div[id]') as HTMLElement
}

describe('TikTok content chapter, real videos', () => {
  it('lists described videos by group, in the given order and without any count', async () => {
    renderTiktokRound(<ContentRealParts />, {
      data: makeData({
        describedVideos: [
          makeTiktokDescribedVideo({
            account: '@primeiro',
            opening: 'você sai da reunião',
            openingKind: TiktokOpeningKind.SPEECH,
            openingTranslation: 'tradução da abertura',
            format: 'tela gravada',
            numbers: '2 milhões de views',
            declaredBy: 'o próprio autor',
            paid: TiktokYesNo.YES,
            evidence: makeTiktokWebEvidence({ statement: 'frase sobre o vídeo' }),
          }),
          makeTiktokDescribedVideo({ account: '@segundo' }),
          makeTiktokDescribedVideo({ account: '@terceiro', group: TiktokVideoGroup.STUDY }),
        ],
      }),
    })

    const work = screen.getByRole('table', { name: 'Vídeos reais: trabalho' })
    expect(within(work).getByText('“você sai da reunião”')).toBeInTheDocument()
    expect(within(work).getByText('Tradução: tradução da abertura')).toBeInTheDocument()
    expect(within(work).getByText('2 milhões de views')).toBeInTheDocument()
    expect(within(work).getByText('declarou: o próprio autor')).toBeInTheDocument()
    expect(within(work).getByText('publicidade paga')).toBeInTheDocument()
    expect(work.textContent!.indexOf('@primeiro')).toBeLessThan(work.textContent!.indexOf('@segundo'))
    expect(within(screen.getByRole('table', { name: 'Vídeos reais: estudo' })).getByText('@terceiro')).toBeInTheDocument()
    expect(getPart('Vídeos reais')).toHaveTextContent('Ela não diz que formato vence.')
    expect(getPart('Vídeos reais').textContent).not.toMatch(/\d+ de \d+/)

    await userEvent.click(screen.getByRole('button', { name: /Fonte do vídeo de @primeiro/ }))

    expect(screen.getByText('frase sobre o vídeo')).toBeInTheDocument()
  })

  it('says what was not informed and that no Brazilian video was found', () => {
    renderTiktokRound(<ContentRealParts />, {
      data: makeData({
        describedVideos: [
          makeTiktokDescribedVideo({ account: null, brand: null, opening: null, market: TiktokEvidenceMarket.ABROAD }),
        ],
      }),
    })

    const work = screen.getByRole('table', { name: 'Vídeos reais: trabalho' })
    expect(within(work).getByText('conta não informado')).toBeInTheDocument()
    expect(within(work).getByText('frase: não informado')).toBeInTheDocument()
    expect(within(work).getAllByText('não informado').length).toBeGreaterThanOrEqual(2)
    expect(getPart('Vídeos reais')).toHaveTextContent('Nenhum vídeo comprovadamente brasileiro foi achado nas páginas abertas.')
    expect(getPart('Vídeos reais')).toHaveTextContent('não achado nas páginas abertas')
  })

  it('keeps banned videos apart, marked, with who decided, why and where', () => {
    renderTiktokRound(<ContentRealParts />, {
      data: makeData({
        describedVideos: [
          makeTiktokDescribedVideo({
            account: '@barrado',
            banned: { by: 'regulador', reason: 'publicidade escondida', country: 'Reino Unido' },
          }),
          makeTiktokDescribedVideo({ account: '@vetado-sem-decisao', group: TiktokVideoGroup.BANNED }),
        ],
      }),
    })

    const banned = screen.getByRole('table', { name: 'Vídeos vetados' })
    for (const text of ['@barrado', '@vetado-sem-decisao', 'regulador', 'publicidade escondida', 'Reino Unido']) {
      expect(within(banned).getByText(text)).toBeInTheDocument()
    }
    expect(within(banned).getAllByText('vetado')).toHaveLength(2)
    expect(within(screen.getByRole('table', { name: 'Vídeos reais: trabalho' })).queryByText('@barrado')).not.toBeInTheDocument()
  })

  it('keeps the banned part on screen when there is no banned video', () => {
    renderTiktokRound(<ContentRealParts />, { data: makeData({}) })

    expect(getPart('Vídeos vetados')).toHaveTextContent('não achado nas páginas abertas')
  })
})

describe('TikTok content chapter, web never opened', () => {
  it('says the web was not collected instead of saying nothing was found', () => {
    const base = makeTiktokRoundData()
    renderTiktokRound(<ContentRealParts />, { data: { ...makeData({}), web: { ...base.web, pages: [] } } })

    for (const part of ['Vídeos reais', 'Vídeos vetados', 'Formatos: o que estudos publicados mediram']) {
      expect(getPart(part)).toHaveTextContent('não coletado: nenhuma página aberta')
      expect(getPart(part)).not.toHaveTextContent('achado nas páginas abertas')
    }
    expect(getPart('Vídeos reais')).toHaveTextContent(
      'Vídeo comprovadamente brasileiro: não coletado: nenhuma página aberta',
    )
  })
})

describe('TikTok content chapter, published studies', () => {
  it('shows each study with its numbers, sample, country, date, source and interest', () => {
    renderTiktokRound(<ContentRealParts />, {
      data: makeData({
        studyWarnings: ['Os estudos discordam.'],
        studies: [
          makeTiktokStudy({
            measured: 'taxa de engajamento',
            numbers: '2,5%',
            sample: '1 milhão de vídeos',
            country: 'Estados Unidos',
            period: '2025',
            sourceName: 'Fonte A',
            url: 'https://example.com/a',
            sellsRelated: 'sim, vende ferramenta',
            readAt: '2026-12-24',
          }),
          makeTiktokStudy({ measured: 'taxa de engajamento', numbers: '4,9%', reused: true }),
        ],
      }),
    })

    const table = screen.getByRole('table', { name: 'Estudos publicados' })
    for (const text of ['2,5%', '4,9%', '1 milhão de vídeos; Estados Unidos; 2025', 'sim, vende ferramenta', 'reaproveitado']) {
      expect(within(table).getByText(text)).toBeInTheDocument()
    }
    expect(within(table).getByRole('link', { name: 'Fonte A' })).toHaveAttribute('href', 'https://example.com/a')
    expect(within(table).getAllByText('lido em 24 dez')).toHaveLength(2)
    expect(screen.getByText('Os estudos discordam.')).toBeInTheDocument()
    expect(screen.getByText('sem dado para o Brasil')).toBeInTheDocument()
  })

  it('keeps a study whose page went offline, with the day it was read', () => {
    renderTiktokRound(<ContentRealParts />, {
      data: makeData({ studies: [makeTiktokStudy({ offline: true, readAt: '2026-12-24', country: 'Brasil' })] }),
    })

    const table = screen.getByRole('table', { name: 'Estudos publicados' })
    expect(within(table).getByText('a página saiu do ar; lida em 24 dez')).toBeInTheDocument()
    expect(screen.queryByText('sem dado para o Brasil')).not.toBeInTheDocument()
  })

  it('does not repeat the Brazil warning and says when no study was read', () => {
    renderTiktokRound(<ContentRealParts />, { data: makeData({ studyWarnings: ['Sem dado para o Brasil.'] }) })

    const part = getPart('Formatos: o que estudos publicados mediram')
    expect(within(part).getAllByText(/sem dado para o brasil/i)).toHaveLength(1)
    expect(part).toHaveTextContent('não achado nas páginas abertas')
  })
})

describe('TikTok content chapter, opening', () => {
  it('opens with the question and shortcuts, and shows the real videos before anything else', () => {
    renderTiktokRound(<ContentSection />, {
      data: makeData({
        opening: {
          question: 'O que funciona em vídeo?',
          answers: { brazil: 'Resposta do Brasil', abroad: 'Resposta do exterior' },
          certainty: TiktokCertainty.LOW,
          certaintyReason: 'Poucas consultas.',
          unknowns: [],
        },
      }),
    })

    expect(screen.getByText('Resposta do Brasil')).toBeInTheDocument()
    const shortcuts = within(screen.getByRole('navigation', { name: 'Partes: O que funciona em vídeo?' }))
    expect(shortcuts.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Vídeos reais',
      'Vídeos vetados',
      'Estudos',
      'Leitura curta',
      'Temas',
      'Comunicação',
      'Formatos e resultado',
      'Anúncios e vídeos',
    ])
    const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)
    expect(titles.slice(0, 3)).toEqual(['Vídeos reais', 'Vídeos vetados', 'Formatos: o que estudos publicados mediram'])
  })
})
