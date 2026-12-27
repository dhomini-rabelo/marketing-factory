import { within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XMentionGroup, XStageStatus } from '@/api/models/x'
import { XSearchOutcome, XSearchStatus } from '@/api/models/x-competitor'
import {
  buildReadingCompany,
  chapter,
  countIndicator,
  openReading,
  reputationStages,
} from '@/pages/x/__tests__/x-mention-reading-setup'

const SWITCH_GROUP = `group/${XMentionGroup.SWITCHES}`
const COMPLAINT_GROUP = `group/${XMentionGroup.COMPLAINTS}`

const table = () => within(chapter().getByRole('table', { name: 'Panorama' }))
const headers = () =>
  table()
    .getAllByRole('columnheader')
    .map((header) => header.textContent)
const row = (company: string) =>
  within(table().getByRole('row', { name: new RegExp(`^${company}`) }))
    .getAllByRole('cell')
    .map((cell) => cell.textContent)

describe('O que falam, panorama', () => {
  it('mostra por empresa o total e as contagens, sem a coluna que não tem valor', () => {
    openReading(
      [buildReadingCompany('tl;dv', 1, [[XMentionGroup.COMPLAINTS], [XMentionGroup.PRAISE]])],
      [countIndicator('tl;dv', COMPLAINT_GROUP, 1), countIndicator('tl;dv', SWITCH_GROUP, null)],
    )

    expect(headers()).toEqual(['Empresa', 'Menções', 'Queixas', 'Interesse não conferido'])
    expect(row('tl;dv')).toEqual(['2', '1', '2'])
  })

  it('não mostra troca não conferida como zero', () => {
    openReading(
      [
        buildReadingCompany('tl;dv', 1, [[XMentionGroup.PRAISE]]),
        buildReadingCompany('Otter', 10, [[XMentionGroup.PRAISE]], {
          stages: reputationStages(XStageStatus.NOT_STARTED),
        }),
        buildReadingCompany('Fathom', 20, [[XMentionGroup.SWITCHES]], {
          stages: reputationStages(XStageStatus.INTERRUPTED),
        }),
      ],
      [
        countIndicator('tl;dv', SWITCH_GROUP, 0),
        countIndicator('Otter', SWITCH_GROUP, null),
        countIndicator('Fathom', SWITCH_GROUP, null),
      ],
    )

    expect(headers()).toEqual(['Empresa', 'Menções', 'Trocas', 'Interesse não conferido'])
    expect(row('tl;dv')[1]).toBe('0')
    expect(row('Otter')[1]).toBe('não conferido')
    expect(row('Fathom')[1]).toBe('1 (leitura interrompida)')
  })

  it('abre na linha da empresa as buscas feitas, sem contar zero na busca que falhou', async () => {
    const search = {
      status: XSearchStatus.DONE,
      purpose: null,
      start: null,
      end: null,
      reachedLimit: false,
    }
    const user = openReading([
      buildReadingCompany('tl;dv', 1, [[XMentionGroup.PRAISE]], {
        mentionSearches: [
          {
            ...search,
            query: '"tl;dv" lang:en',
            resultsRead: 40,
            valid: 12,
            outcome: XSearchOutcome.FOUND,
          },
          {
            ...search,
            query: '@tldview',
            resultsRead: 0,
            valid: 0,
            outcome: XSearchOutcome.OPERATOR_FAILED,
          },
        ],
      }),
    ])

    expect(table().queryByRole('list', { name: 'Buscas feitas' })).not.toBeInTheDocument()

    await user.click(table().getByRole('button', { name: /^tl;dv/ }))

    const [found, failed] = within(
      table().getByRole('list', { name: 'Buscas feitas' }),
    ).getAllByRole('listitem')

    expect(found).toHaveTextContent('lidos: 40 · válidos: 12')
    expect(failed).toHaveTextContent('a busca não funcionou')
    expect(failed).not.toHaveTextContent('lidos: 0')
  })
})
