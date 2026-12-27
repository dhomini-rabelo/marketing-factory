import { fireEvent, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XMentionGroup } from '@/api/models/x'
import { XBrandResponseAuthor, XBrandResponseStatus } from '@/api/models/x-competitor'
import { XIndicatorUnit } from '@/api/models/x-indicators'
import { buildPost, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import {
  buildReadingCompany,
  group,
  openReading,
  type ReadingEntry,
} from '@/pages/x/__tests__/x-mention-reading-setup'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'

const BLOCK = 'Como a empresa responde'

const ORIGINAL = {
  url: postUrl(900),
  text: 'Is there a free plan?',
  textPt: 'Tem plano grátis?',
  publishedAt: null,
}

function complaint(status: XBrandResponseStatus | null): ReadingEntry {
  return [
    XMentionGroup.COMPLAINTS,
    {
      brandResponse: status && {
        status,
        by: status === XBrandResponseStatus.REPLIED ? XBrandResponseAuthor.PERSON : null,
        date: null,
        url: null,
        text: status === XBrandResponseStatus.REPLIED ? 'We are fixing it.' : null,
        textPt: null,
      },
    },
  ]
}

function replyRate(value: number | null) {
  return {
    key: buildXCompetitorKey('tl;dv', 'mentions/replyRate/complaints'),
    value,
    unit: XIndicatorUnit.PERCENT,
    sample: 0,
    note: null,
    previous: null,
  }
}

function buildReplies(count: number) {
  return Array.from({ length: count }, (_, index) =>
    buildPost(index + 1, { text: `Reply ${index + 1}`, isReply: true, replyTo: ORIGINAL }),
  )
}

describe('O que falam, como a empresa responde', () => {
  it('põe a resposta da marca ao lado do post original', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [], {
        posts: [
          buildPost(1, { text: 'Yes, there is.', isReply: true, replyTo: ORIGINAL }),
          buildPost(2, { text: 'Post solto.', isReply: false, replyTo: null }),
        ],
      }),
    ])

    const [pair, ...others] = group(BLOCK).getAllByRole('listitem')

    expect(others).toHaveLength(0)
    expect(pair).toHaveTextContent('Is there a free plan?')
    expect(pair).toHaveTextContent('Tem plano grátis?')
    expect(pair).toHaveTextContent('Yes, there is.')
    expect(within(pair).getByRole('link', { name: /Abrir o original no X/ })).toHaveAttribute(
      'href',
      ORIGINAL.url,
    )
    expect(group(BLOCK).queryByText('Post solto.')).not.toBeInTheDocument()
  })

  it('diz que o original não foi gravado quando a resposta vem sem replyTo', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [], {
        posts: [buildPost(1, { text: 'Thanks!', isReply: true, replyTo: null })],
      }),
    ])

    const pair = group(BLOCK).getByRole('listitem')

    expect(pair).toHaveTextContent('O post respondido não foi gravado')
    expect(pair).toHaveTextContent('Thanks!')
    expect(
      within(pair).queryByRole('link', { name: /Abrir o original no X/ }),
    ).not.toBeInTheDocument()
  })

  it('conta o post sem separação como não conferido, nunca como não resposta', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [], {
        posts: [
          buildPost(1, { isReply: null }),
          buildPost(2, { isReply: null }),
          buildPost(3, { isReply: false }),
        ],
      }),
    ])

    expect(group(BLOCK).getByText('Posts da conta não conferidos: 2')).toBeInTheDocument()
    expect(
      group(BLOCK).getByText('Nenhuma resposta da marca entre 1 posts conferidos.'),
    ).toBeInTheDocument()
  })

  it('não afirma que não há resposta quando nenhum post foi separado', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [], { posts: [buildPost(1, { isReply: null })] }),
    ])

    expect(
      group(BLOCK).getByText('Respostas da conta ainda não conferidas nos 1 posts lidos.'),
    ).toBeInTheDocument()
    expect(group(BLOCK).queryByText(/Nenhuma resposta da marca/)).not.toBeInTheDocument()
  })

  it('mostra a taxa de resposta nas queixas com até 20% sem conferência', () => {
    openReading(
      [
        buildReadingCompany('tl;dv', 1, [
          complaint(XBrandResponseStatus.REPLIED),
          complaint(XBrandResponseStatus.NONE_PUBLIC),
          complaint(XBrandResponseStatus.NONE_PUBLIC),
          complaint(XBrandResponseStatus.NONE_PUBLIC),
          complaint(null),
        ]),
      ],
      [replyRate(25)],
    )

    expect(group(BLOCK).getByText(/Taxa de resposta nas queixas/)).toHaveTextContent(
      '25% (1 de 4 queixas conferidas)',
    )
    expect(group(BLOCK).getByRole('listitem')).toHaveTextContent('We are fixing it.')
    expect(group(BLOCK).getByRole('listitem')).toHaveTextContent('Resposta de uma pessoa da empresa')
  })

  it('esconde a taxa com mais de 20% sem conferência e diz por quê', () => {
    openReading(
      [
        buildReadingCompany('tl;dv', 1, [
          complaint(XBrandResponseStatus.REPLIED),
          complaint(XBrandResponseStatus.NOT_CHECKED),
          complaint(null),
        ]),
      ],
      [replyRate(null)],
    )

    expect(
      group(BLOCK).getByText(/ainda não se verificou se a empresa respondeu a 2 de 3 queixas/),
    ).toBeInTheDocument()
    expect(group(BLOCK).queryByText(/Taxa de resposta nas queixas/)).not.toBeInTheDocument()
  })

  it('recolhe em 3 respostas por empresa quando há mais de uma empresa', () => {
    openReading([
      buildReadingCompany('tl;dv', 1, [], { posts: buildReplies(5) }),
      buildReadingCompany('Fathom', 2, [], { posts: buildReplies(2) }),
    ])

    const tldv = within(group(BLOCK).getByRole('group', { name: 'Respostas de tl;dv' }))
    const fathom = within(group(BLOCK).getByRole('group', { name: 'Respostas de Fathom' }))

    expect(tldv.getAllByRole('listitem')).toHaveLength(3)
    expect(fathom.getAllByRole('listitem')).toHaveLength(2)
    expect(fathom.queryByRole('button')).not.toBeInTheDocument()

    fireEvent.click(tldv.getByRole('button', { name: 'Ver as 5 respostas' }))

    expect(tldv.getAllByRole('listitem')).toHaveLength(5)
    expect(tldv.getAllByRole('listitem')[3]).toHaveFocus()
    expect(tldv.queryByRole('button')).not.toBeInTheDocument()
  })

  it('mostra até 10 respostas quando só há uma empresa', () => {
    openReading([buildReadingCompany('tl;dv', 1, [], { posts: buildReplies(12) })])

    expect(group(BLOCK).getAllByRole('listitem')).toHaveLength(10)

    fireEvent.click(group(BLOCK).getByRole('button', { name: 'Ver as 12 respostas' }))

    expect(group(BLOCK).getAllByRole('listitem')).toHaveLength(12)
  })
})
