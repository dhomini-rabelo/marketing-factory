import { describe, expect, it } from 'vitest'
import { XMentionGroup } from '@/api/models/x'
import { XSpeakerInterest, XSpeakerRelation } from '@/api/models/x-competitor'
import {
  buildReadingCompany,
  cards,
  group,
  openReading,
  type ReadingEntry,
} from '@/pages/x/__tests__/x-mention-reading-setup'

function comparison(interest: XSpeakerInterest | null, rivals: string[] = []): ReadingEntry {
  const speaker = interest && { interest, relation: XSpeakerRelation.UNKNOWN, evidence: null }

  return [XMentionGroup.COMPARISONS, { rivals, speaker }]
}

const columns = () =>
  group('Comparações')
    .queryAllByRole('heading', { level: 5 })
    .map((heading) => heading.textContent)

describe('O que falam, comparações', () => {
  it('conta os rivais citados e separa por interesse declarado', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [
        comparison(XSpeakerInterest.AFFILIATE, ['Otter']),
        comparison(null, ['Fathom']),
        comparison(XSpeakerInterest.NONE_DECLARED, ['otter', 'Fathom']),
        comparison(XSpeakerInterest.AD, ['Otter']),
      ]),
    ])

    expect(group('Comparações').getByRole('list', { name: 'Rivais citados' })).toHaveTextContent(
      'Rivais citados: Otter (3), Fathom (2)',
    )
    expect(columns()).toEqual(['Não declarou (1)', 'Declarou (2)', 'Não conferido (1)'])
    expect(cards('Comparações')).toHaveLength(4)
  })

  it('com uma coluna só, usa a mesma grade de cards dos outros grupos', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [comparison(null), comparison(null), comparison(null)]),
    ])

    expect(group('Comparações').getByRole('list', { name: 'Menções' })).toHaveClass('md:grid-cols-2')
  })

  it('some com a coluna vazia', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [comparison(XSpeakerInterest.AD, ['Otter'])]),
    ])

    expect(columns()).toEqual(['Declarou (1)'])
  })

  it('mostra 10 cards somando as colunas e abre todas', async () => {
    const user = openReading([
      buildReadingCompany('tl;dv', 1, [
        ...Array.from({ length: 8 }, () => comparison(XSpeakerInterest.NONE_DECLARED)),
        ...Array.from({ length: 4 }, () => comparison(XSpeakerInterest.AD)),
      ]),
    ])

    expect(cards('Comparações')).toHaveLength(10)
    expect(columns()).toEqual(['Não declarou (8)', 'Declarou (4)'])

    await user.click(group('Comparações').getByRole('button', { name: 'Ver as 12 comparações' }))

    expect(cards('Comparações')).toHaveLength(12)
  })
})
