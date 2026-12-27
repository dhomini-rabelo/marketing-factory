import { describe, expect, it } from 'vitest'
import { buildFoundCompetitor, buildPost, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'

describe('aba do concorrente: posicionamento', () => {
  it('mostra as quatro linhas e abre os posts citados', async () => {
    const competitor = buildFoundCompetitor({
      posts: [buildPost(1, { text: 'Grave e resuma' })],
      positioning: {
        promise: { text: 'Nunca mais anote', evidenceUrls: [postUrl(1)] },
        audience: { text: 'Times de vendas', evidenceUrls: [] },
        proof: { text: 'Milhões de reuniões', evidenceUrls: [] },
        difference: { text: 'Plano grátis', evidenceUrls: [] },
      },
    })
    const { section, user } = await openXCompetitor(competitor)
    const positioning = section('Posicionamento')

    expect(positioning.getByText('Interpretação da coleta')).toBeInTheDocument()
    expect(positioning.getByText('Times de vendas')).toBeInTheDocument()
    expect(positioning.getByText('Milhões de reuniões')).toBeInTheDocument()
    expect(positioning.getByText('Plano grátis')).toBeInTheDocument()

    await user.click(positioning.getByText('Nunca mais anote'))

    expect(positioning.getByText('Grave e resuma')).toBeVisible()
  })

  it('o que falta vira uma linha, com o motivo gravado', async () => {
    const competitor = buildFoundCompetitor({
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'positioning', reason: 'Perfil sem posts de produto' }],
      },
    })
    const { section } = await openXCompetitor(competitor)
    const positioning = section('Posicionamento')

    expect(
      positioning.getByText(
        'Os posts lidos não deixam claro: promessa, público, prova, diferença.',
      ),
    ).toBeVisible()
    expect(positioning.getByText('Perfil sem posts de produto')).toBeVisible()
  })
})
