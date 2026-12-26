import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { buildTally, buildTallyRow, plain } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { TallyCard } from '@/pages/reddit/components/blocks/tally/tally-card'

describe('TallyCard', () => {
  it('quotes literal phrases, marks a single sighting and explains a missing phrase without quotation marks', () => {
    renderBlock(
      <TallyCard
        tally={buildTally({
          rows: [
            buildTallyRow('Fila na entrega', { translation: plain('tradução livre'), source: plain('mural do bairro') }),
            buildTallyRow('Troco errado', {
              count: null,
              isSingleSighting: true,
              quote: { kind: 'absent', text: plain('sem frase') },
            }),
          ],
        })}
      />,
    )

    const [quoted, absent] = screen.getAllByRole('listitem')
    expect(quoted).toHaveTextContent('“frase sobre Fila na entrega”')
    expect(quoted).toHaveTextContent('3 de 9 relatos')
    expect(quoted).toHaveTextContent('tradução livre')
    expect(quoted).toHaveTextContent('mural do bairro')
    expect(quoted).not.toHaveTextContent('visto uma vez')
    expect(absent).toHaveTextContent('visto uma vez')
    expect(absent).toHaveTextContent('sem frase')
    expect(absent).not.toHaveTextContent('“')
  })

  it('folds the extra rows until asked for and keeps the set-apart rows and gaps in view', async () => {
    const { user } = renderBlock(
      <TallyCard
        tally={buildTally({
          hiddenRows: [buildTallyRow('Pão frio'), buildTallyRow('Porta estreita')],
          apartRows: [buildTallyRow('Não dá para saber o horário')],
          gaps: [[plain('fim de semana'), plain('ninguém perguntou')]],
        })}
        intro={[{ kind: 'paragraph', text: plain('Abertura da contagem.') }]}
        outro={[{ kind: 'paragraph', text: plain('Fonte: caderno do balcão.') }]}
      />,
    )

    expect(screen.getByText('Pão frio')).not.toBeVisible()
    expect(screen.getByText('Não dá para saber o horário')).toBeVisible()
    expect(screen.getByText(/fim de semana/)).toHaveTextContent('fim de semana · ninguém perguntou')
    expect(screen.getByText('Abertura da contagem.')).toBeVisible()
    expect(screen.getByText('Fonte: caderno do balcão.')).toBeVisible()

    await user.click(screen.getByText('ver mais 2'))

    expect(screen.getByText('Pão frio')).toBeVisible()
  })
})
