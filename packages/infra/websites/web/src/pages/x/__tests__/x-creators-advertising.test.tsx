import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { XDisclosure } from '@/api/models/x-round-document'
import { XCreatorsAdvertising } from '@/pages/x/components/creators/x-creators-advertising'
import { buildCreator, buildCreatorsDocument, buildVideo, renderXSection } from './x-creators-fixtures'

function readCounts(name: string) {
  const group = screen.getByLabelText(name)

  return [...group.children].map((item) => item.textContent)
}

describe('publicidade', () => {
  it('counts each video by notice and affiliate link, keeping the unknown apart', () => {
    const creators = buildCreatorsDocument({
      creators: [
        buildCreator({
          videos: [
            buildVideo({
              disclosure: XDisclosure.DECLARED,
              disclosureEvidence: '#publi',
              hasAffiliateLink: true,
            }),
            buildVideo({
              url: 'https://x.com/ana/status/102',
              disclosure: XDisclosure.NOT_DECLARED,
              hasAffiliateLink: null,
            }),
            buildVideo({ url: 'https://x.com/ana/status/103', hasAffiliateLink: null }),
          ],
        }),
      ],
    })
    renderXSection(<XCreatorsAdvertising creators={creators} />)

    expect(readCounts('Aviso de publicidade')).toEqual([
      'Declarada1',
      'Não vi aviso1',
      'Não dá para saber1',
    ])
    expect(readCounts('Link de afiliado')).toEqual([
      'Com link de afiliado1',
      'Sem link de afiliado0',
      'Link: não dá para saber2',
    ])
    const proofs = within(screen.getByRole('list', { name: 'Provas de publicidade' }))
    expect(proofs.getAllByRole('listitem')).toHaveLength(1)
    expect(proofs.getByRole('listitem')).toHaveTextContent('@ana')
    expect(proofs.getByRole('listitem')).toHaveTextContent('Declarada: #publi')
  })

  it('does not show zeros when there is no video', () => {
    renderXSection(<XCreatorsAdvertising creators={buildCreatorsDocument({ creators: [] })} />)

    expect(
      screen.getByText('Procuramos e não achamos vídeo para contar publicidade.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Declarada')).not.toBeInTheDocument()
  })
})
