import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XCreatorsLearned } from '@/pages/x/components/creators/x-creators-learned'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import { buildCreatorsDocument, renderXSection } from './x-creators-fixtures'

describe('o que aprendemos sobre criadores', () => {
  it('shows up to five conclusions and leads to the video that proves one', async () => {
    const summary = Array.from({ length: 6 }, (_, position) => ({
      claim: `Conclusão ${position + 1}`,
      useForUs: `Uso ${position + 1}`,
      evidenceUrls: ['https://x.com/ana/status/101'],
    }))
    const creators = buildCreatorsDocument({ summary })
    const { user, goTo } = renderXSection(<XCreatorsLearned creators={creators} />, {
      round: { creators },
    })

    const cards = within(screen.getByRole('list', { name: 'Conclusões' })).getAllByText(/^Conclusão/)
    expect(cards).toHaveLength(5)
    expect(screen.queryByText(/Uso 1/)).not.toBeInTheDocument()
    expect(screen.getByText('Interpretação da coleta')).toBeInTheDocument()

    await user.click(screen.getAllByText('Vídeos que provam')[0])
    await user.click(screen.getAllByRole('button', { name: /Como gravo minhas reuniões/ })[0])

    expect(goTo).toHaveBeenCalledWith(X_CREATORS_DESTINATION, 'post:101')
  })

  it('shows the recorded reason when there is no conclusion', () => {
    const creators = buildCreatorsDocument({
      limits: { missing: [{ field: 'summary', reason: 'Poucos vídeos para concluir' }] },
    } as Parameters<typeof buildCreatorsDocument>[0])
    renderXSection(<XCreatorsLearned creators={creators} />)

    expect(screen.getByText('Poucos vídeos para concluir')).toBeInTheDocument()
    expect(screen.queryByRole('list')).not.toBeInTheDocument()
  })
})
