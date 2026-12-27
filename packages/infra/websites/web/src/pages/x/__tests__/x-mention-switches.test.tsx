import { describe, expect, it } from 'vitest'
import { XMentionGroup, XStageStatus } from '@/api/models/x'
import { XSwitchStatus } from '@/api/models/x-competitor'
import {
  buildReadingCompany,
  cards,
  chapter,
  group,
  openReading,
  reputationStages,
} from '@/pages/x/__tests__/x-mention-reading-setup'

const SWITCH = { from: 'tl;dv', to: 'Fathom', reason: 'preço alto', status: XSwitchStatus.SWITCHED }

describe('O que falam, trocas', () => {
  it('mostra de onde para onde, a situação, o motivo e a frase', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [
        [XMentionGroup.SWITCHES, { switch: SWITCH }],
        [
          XMentionGroup.SWITCHES,
          {
            switch: { from: 'tl;dv', to: null, reason: null, status: XSwitchStatus.THREATENS },
          },
        ],
      ]),
    ])

    const [switched, threatens] = cards('Trocas')

    expect(switched).toHaveTextContent('tl;dv → Fathom')
    expect(switched).toHaveTextContent('Situação:já trocou')
    expect(switched).toHaveTextContent('Motivo:preço alto')
    expect(switched).toHaveTextContent('Mencao 1.')
    expect(threatens).toHaveTextContent('tl;dv → destino não dito')
    expect(threatens).toHaveTextContent('Situação:ameaça trocar')
    expect(threatens).toHaveTextContent('Motivo:não dito')
    expect(group('Trocas').queryByText('leitura interrompida')).not.toBeInTheDocument()
  })

  it('diz que a troca ainda não foi conferida, sem mostrar zero', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [[XMentionGroup.PRAISE]], {
        stages: reputationStages(XStageStatus.NOT_STARTED),
      }),
    ])

    expect(group('Trocas').getByRole('heading', { name: 'Trocas' })).toBeInTheDocument()
    expect(group('Trocas').getByText('Ainda não conferido')).toBeInTheDocument()
    expect(chapter().queryByText(/Trocas \(0\)/)).not.toBeInTheDocument()
  })

  it('mostra as trocas já achadas com leitura interrompida', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [[XMentionGroup.SWITCHES, { switch: SWITCH }]], {
        stages: reputationStages(XStageStatus.INTERRUPTED),
      }),
    ])

    expect(cards('Trocas')).toHaveLength(1)
    expect(group('Trocas').getByRole('heading', { name: 'Trocas (1)' })).toBeInTheDocument()
    expect(group('Trocas').getByText('leitura interrompida')).toBeInTheDocument()
  })
})
