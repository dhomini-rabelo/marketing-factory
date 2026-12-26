import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XIndicator, XIndicatorNote, XIndicatorUnit } from '@/api/models/x-indicators'
import { type XCreatorsDocument, XVideoApproach } from '@/api/models/x-round-document'
import { XCreatorsModels } from '@/pages/x/components/creators/x-creators-models'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import { buildCreator, buildCreatorsDocument, buildVideo, renderXSection } from './x-creators-fixtures'
import { buildIndicators } from './x-render-page'

function buildIndicator(metric: string, value: number): XIndicator {
  return {
    key: `creators/approach/review/${metric}`,
    value,
    unit: XIndicatorUnit.COUNT,
    sample: 5,
    note: null,
    previous: null,
  }
}

const review = { approach: XVideoApproach.REVIEW, text: 'Testei o Fathom' }

const creators = buildCreatorsDocument({
  creators: [
    buildCreator({
      videos: [
        buildVideo(),
        buildVideo({ ...review, url: 'https://x.com/ana/status/102' }),
        buildVideo({ ...review, url: 'https://x.com/ana/status/103' }),
      ],
    }),
  ],
  approachNotes: [{ approach: XVideoApproach.REVIEW, howItIsMade: 'Tela gravada com voz por cima' }],
  limits: { missing: [{ field: 'approachNotes', reason: 'Poucos tutoriais para descrever' }] },
} as Parameters<typeof buildCreatorsDocument>[0])

describe('como abordam', () => {
  it('lists the models with videos, the most frequent first, with their numbers', () => {
    const indicators = buildIndicators({
      indicators: [buildIndicator('videos', 2), buildIndicator('views', 4100)],
    })
    const { container } = renderXSection(<XCreatorsModels creators={creators} />, {
      round: { creators },
      indicators,
    })
    const summaries = [...container.querySelectorAll('summary')]

    expect(screen.getByRole('region', { name: 'Como abordam' })).toBeInTheDocument()
    expect(summaries).toHaveLength(2)
    expect(summaries[0]).toHaveTextContent('AvaliaçãoVídeos: 2Visualizações: 4.100')
    expect(summaries[0]).toHaveTextContent('Salvos: não calculado')
    expect(summaries[1]).toHaveTextContent('Tutorial')
    expect(screen.getByText(/são medianas$/)).toBeInTheDocument()
  })

  it('shows bookmarks per thousand views as a rate, without the yield mark or hint', () => {
    const rate = {
      ...buildIndicator('bookmarksPerThousandViews', 16.4),
      unit: XIndicatorUnit.RATIO,
    }
    const { container } = renderXSection(<XCreatorsModels creators={creators} />, {
      round: { creators },
      indicators: buildIndicators({ indicators: [rate] }),
    })
    const value = container.querySelector(`[data-indicator="${rate.key}"]`)

    expect(value).toHaveTextContent(/^16,4$/)
    expect(value).not.toHaveAttribute('title')
  })

  it('warns about few posts once per model, not in every column', () => {
    const fewPosts = (metric: string, value: number) => ({
      ...buildIndicator(metric, value),
      sample: 2,
      note: XIndicatorNote.FEW_POSTS,
    })
    const { container } = renderXSection(<XCreatorsModels creators={creators} />, {
      round: { creators },
      indicators: buildIndicators({
        indicators: [fewPosts('views', 4100), fewPosts('replies', 12), fewPosts('bookmarks', 40)],
      }),
    })
    const [review] = container.querySelectorAll('summary')

    expect(review).toHaveTextContent('Avaliaçãopoucos posts (2)')
    expect(review.textContent?.match(/poucos posts/g)).toHaveLength(1)
    expect(review).toHaveTextContent('Visualizações: 4.100Respostas: 12')
  })

  it('opens the videos of a model and how it is made', async () => {
    const { user, goTo, container } = renderXSection(<XCreatorsModels creators={creators} />, {
      round: { creators },
    })
    const [first, second] = [...container.querySelectorAll('details')]

    await user.click(within(first).getByText('Avaliação'))

    expect(within(first).getByText('Como é feito: Tela gravada com voz por cima')).toBeVisible()
    const videos = within(first).getAllByRole('button', { name: /Testei o Fathom/ })
    expect(videos).toHaveLength(2)

    await user.click(videos[0])

    expect(goTo).toHaveBeenCalledWith(X_CREATORS_DESTINATION, 'post:102')
    expect(within(second).getByText('Poucos tutoriais para descrever')).toBeInTheDocument()
  })

  it('shows the recorded reason when there is no creator', () => {
    const empty = buildCreatorsDocument({
      creators: [],
      limits: {
        missing: [{ field: 'creators', reason: 'A busca de criadores não rodou' }],
      } as XCreatorsDocument['limits'],
    })
    const { container } = renderXSection(<XCreatorsModels creators={empty} />)

    expect(screen.getByText('A busca de criadores não rodou')).toBeInTheDocument()
    expect(container.querySelector('details')).not.toBeInTheDocument()
  })
})
