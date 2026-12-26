import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildTally, buildTallyRow } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { TallyPair } from '@/pages/reddit/components/blocks/tally/tally-pair'

describe('TallyPair', () => {
  it('puts each side in its own labelled card, keeping the received order', () => {
    const { container } = renderBlock(
      <TallyPair
        tallies={[
          buildTally({ side: 'brasil', label: 'Brasil', rows: [buildTallyRow('Pão francês')] }),
          buildTally({ side: 'exterior', label: 'Exterior', rows: [buildTallyRow('Baguete')] }),
        ]}
      />,
    )

    const home = container.querySelector('[data-side="brasil"]')
    const abroad = container.querySelector('[data-side="exterior"]')
    expect(home).toContainElement(screen.getByText('Brasil'))
    expect(home).toContainElement(screen.getByText('Pão francês'))
    expect(abroad).toContainElement(screen.getByText('Exterior'))
    expect(abroad).toContainElement(screen.getByText('Baguete'))
    expect(home?.nextElementSibling).toBe(abroad)
  })
})
