import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { XCreatorToContact } from '@/api/models/x-round-document'
import { XCreatorsToContact } from '@/pages/x/components/creators/x-creators-to-contact'
import { X_CREATORS_TAB } from '@/pages/x/utils/x-tab'
import { renderXSection } from './x-creators-fixtures'
import { buildSynthesis } from './x-util-fixtures'

function buildContact(handle: string): XCreatorToContact {
  return { handle, reason: `Motivo de ${handle}`, approach: `Abordagem de ${handle}`, caution: null }
}

describe('quem procurar primeiro', () => {
  it('lists up to five creators in order and leads to the creator card', async () => {
    const handles = ['ana', 'bia', 'caio', 'duda', 'eli', 'fabi']
    const creatorsToContact = handles.map(buildContact)
    creatorsToContact[0] = { ...creatorsToContact[0], caution: 'vídeo pago' }
    const { user, goTo } = renderXSection(<XCreatorsToContact />, {
      round: { synthesis: buildSynthesis({ creatorsToContact }) },
    })

    const cards = screen.getAllByRole('listitem')
    expect(cards).toHaveLength(5)
    expect(within(cards[0]).getByText('@ana')).toBeInTheDocument()
    expect(within(cards[0]).getByText('Motivo de ana')).toBeInTheDocument()
    expect(within(cards[0]).getByText('Cuidado: vídeo pago')).toBeInTheDocument()
    expect(within(cards[1]).queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('O bot não procura ninguém. O contato é seu.')).toBeInTheDocument()

    await user.click(within(cards[0]).getByText('Como abordar'))
    await user.click(screen.getByRole('button', { name: 'Ver o cartão de @ana' }))

    expect(goTo).toHaveBeenCalledWith(X_CREATORS_TAB, 'creator:ana')
  })

  it('warns that the conclusions are not written yet', () => {
    renderXSection(<XCreatorsToContact />)

    expect(
      screen.getByText('As conclusões entram quando a coleta terminar'),
    ).toBeInTheDocument()
  })

  it('shows a reason when the synthesis names nobody', () => {
    renderXSection(<XCreatorsToContact />, { round: { synthesis: buildSynthesis() } })

    expect(screen.getByText('O bot não gravou o motivo')).toBeInTheDocument()
  })
})
