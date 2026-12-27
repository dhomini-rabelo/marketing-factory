import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XCollectionStatus, XVideoWatched } from '@/api/models/x-competitor'
import type { XCreatorVideo } from '@/api/models/x-round-document'
import { XCreatorsInside } from '@/pages/x/components/creators/x-creators-inside'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import { buildCreator, buildCreatorsDocument, buildVideo, renderXSection } from './x-creators-fixtures'

function buildOpenedVideo(number: number, overrides: Partial<XCreatorVideo> = {}) {
  return buildVideo({
    url: `https://x.com/ana/status/${number}`,
    text: `Vídeo ${number}`,
    opened: true,
    repliesRead: 0,
    video: {
      watched: XVideoWatched.FULL,
      firstScene: `Cena ${number}`,
      firstLine: `Fala ${number}`,
    } as XCreatorVideo['video'],
    ...overrides,
  })
}

const metrics = (bookmarks: number) => ({
  views: 1200,
  likes: null,
  replies: null,
  reposts: null,
  bookmarks,
})

describe('melhores vídeos por dentro', () => {
  it('shows every opened video, the most saved first, with scenes, numbers and replies', async () => {
    const creators = buildCreatorsDocument({
      creators: [
        buildCreator({
          videos: [
            buildOpenedVideo(1, { metrics: metrics(3), repliesRead: 1 }),
            buildVideo({ url: 'https://x.com/ana/status/9', text: 'Fechado' }),
          ],
        }),
        buildCreator({
          handle: 'bia',
          videos: [buildOpenedVideo(2, { metrics: metrics(40), repliesRead: 12 })],
        }),
      ],
    })
    const { user, goTo } = renderXSection(<XCreatorsInside creators={creators} />)
    const cards = within(screen.getByRole('list', { name: 'Vídeos abertos' })).getAllByRole(
      'listitem',
    )

    expect(cards.map((card) => card.getAttribute('aria-label'))).toEqual([
      'Vídeo de @bia',
      'Vídeo de @ana',
    ])
    expect(cards[0]).toHaveTextContent('Primeira cena: Cena 2')
    expect(cards[0]).toHaveTextContent('Primeira fala: Fala 2')
    expect(cards[0]).toHaveTextContent('Visualizações: 1.200')
    expect(cards[0]).toHaveTextContent('Salvos: 40')
    expect(cards[0]).toHaveTextContent('12 respostas lidas')
    expect(cards[1]).toHaveTextContent('1 resposta lida')
    expect(screen.queryByText(/Fechado/)).not.toBeInTheDocument()

    await user.click(within(cards[0]).getByRole('button', { name: 'Ver na lista de criadores' }))

    expect(goTo).toHaveBeenCalledWith(X_CREATORS_DESTINATION, 'post:2')
  })

  it.each([
    [XCollectionStatus.COMPLETE, 'Procuramos e não achamos vídeo aberto pela coleta.'],
    [XCollectionStatus.PARTIAL, 'Leitura interrompida. Vai mostrar vídeo aberto pela coleta.'],
  ])('says why there is no opened video when the collection is %s', (status, text) => {
    renderXSection(<XCreatorsInside creators={buildCreatorsDocument({ status })} />)

    expect(screen.getByText(text)).toBeInTheDocument()
  })
})
