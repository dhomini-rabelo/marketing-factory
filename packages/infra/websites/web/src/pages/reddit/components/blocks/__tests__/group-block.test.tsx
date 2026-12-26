import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { GroupBlock } from '@/pages/reddit/components/blocks/group-block'

describe('GroupBlock', () => {
  it('heads the segments with the group title', () => {
    renderBlock(
      <GroupBlock
        group={{
          kind: 'content',
          title: plain('Horários de pico'),
          segments: [{ kind: 'warning', text: plain('Medido em um só dia.') }],
        }}
        openQuestionsHref="#cobertura"
      />,
    )

    expect(screen.getByRole('heading', { name: 'Horários de pico' })).toBeInTheDocument()
    expect(screen.getByRole('note')).toHaveTextContent('Medido em um só dia.')
  })

  it('reduces the open questions to one line that leads to where they are', () => {
    renderBlock(<GroupBlock group={{ kind: 'open-questions', count: 7 }} openQuestionsHref="#aberto-p03" />)

    expect(screen.getByRole('link', { name: 'O que não dá para saber nesta parte: 7 perguntas' })).toHaveAttribute(
      'href',
      '#aberto-p03',
    )
  })

  it('counts a single open question in the singular', () => {
    renderBlock(<GroupBlock group={{ kind: 'open-questions', count: 1 }} openQuestionsHref="#aberto-p03" />)

    expect(screen.getByRole('link', { name: 'O que não dá para saber nesta parte: 1 pergunta' })).toBeInTheDocument()
  })
})
