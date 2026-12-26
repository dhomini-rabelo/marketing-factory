import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XIndicatorNote, type XIndicator } from '@/api/models/x-indicators'
import type { XProfile } from '@/api/models/x-competitor'
import { XEvidenceKind, XGapStrength, type XSynthesisDocument } from '@/api/models/x-round-document'
import { buildIndicators, renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  buildCompetitor,
  buildIndicator,
  buildRound,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { nameXIndicator } from '@/pages/x/utils/x-indicator-name'

const TITLE = 'Espaços para o Cally'

const synthesis = buildSynthesis({
  gaps: [
    {
      title: 'Ninguém fala de português',
      why: 'Os pedidos ficam sem resposta.',
      strength: XGapStrength.STRONG,
      couldBeWrong: 'A busca pode ter perdido pedidos.',
      evidence: [],
    },
  ],
})

const competitors = [
  { name: 'tl;dv', followers: 900 },
  { name: 'Fathom', followers: 100 },
  { name: 'Fireflies', followers: 500 },
].map(({ name, followers }) =>
  buildCompetitor({ name, profile: { url: null, followers } as XProfile }),
)

function buildMedian(name: string): XIndicator {
  return buildIndicator({
    key: `competitor/${encodeURIComponent(name)}/medianInteractions`,
    value: 8,
    sample: 30,
  })
}

async function renderSection(
  overrides: Parameters<typeof buildRound>[0],
  indicators: XIndicator[] = [],
) {
  const view = renderXRounds([buildRound(overrides)], {
    indicators: buildIndicators({ indicators }),
  })

  return { ...view, section: within(await screen.findByRole('region', { name: TITLE })) }
}

describe('X overview spaces', () => {
  it('shows the gaps with their strength and reason', async () => {
    const { section } = await renderSection({ synthesis })

    expect(section.getByText('Leitura do bot')).toBeInTheDocument()
    expect(section.getByText('Ninguém fala de português')).toBeInTheDocument()
    expect(section.getByText('· prova forte', { exact: false })).toBeInTheDocument()
    const gap = within(section.getByRole('article', { name: 'Ninguém fala de português' }))
    expect(gap.getByText('Os pedidos ficam sem resposta.')).toBeInTheDocument()
  })

  it('builds the ruler from the two smallest accounts even without synthesis', async () => {
    const indicators = [
      ...competitors.map(({ name }) => buildMedian(name)),
      buildIndicator({ key: 'baseline/medianInteractions/low', value: 4 }),
      buildIndicator({ key: 'baseline/medianInteractions/high', value: 9 }),
    ]
    const { section } = await renderSection({ competitors }, indicators)

    const ruler = within(section.getByRole('group', { name: 'Régua de partida' }))
    expect(await ruler.findByText(/As duas menores contas lidas/)).toHaveTextContent(
      'Fathom (100 seguidores, 30 posts na conta) e Fireflies (500 seguidores, 30 posts na conta).',
    )
    expect(ruler.getByText('4')).toBeInTheDocument()
    expect(ruler.getByText('9')).toBeInTheDocument()
    expect(section.queryByText('Leitura do bot')).not.toBeInTheDocument()
  })

  it('says only once that a ruler line with no ends was not calculated', async () => {
    const user = userEvent.setup()
    const highKey = 'baseline/medianInteractions/high'
    const note = XIndicatorNote.NOT_CALCULATED
    const indicators = [
      ...competitors.map(({ name }) => buildMedian(name)),
      buildIndicator({ key: 'baseline/medianInteractions/low', value: null, note }),
      buildIndicator({ key: highKey, value: null, note }),
    ]
    const gap: XSynthesisDocument['gaps'][number] = {
      ...synthesis.gaps[0],
      evidence: [{ kind: XEvidenceKind.INDICATOR, key: highKey }],
    }
    const { section } = await renderSection(
      { competitors, synthesis: { ...synthesis, gaps: [gap] } },
      indicators,
    )

    const ruler = within(section.getByRole('group', { name: 'Régua de partida' }))
    const line = await ruler.findByText('Interações por post (mediana):')
    expect(line.nextElementSibling).toHaveTextContent(/^não calculado$/)

    await user.click(
      section.getByRole('button', { name: new RegExp(nameXIndicator(highKey).replace(/[()]/g, '.')) }),
    )

    expect(document.querySelector(`[data-indicator="${highKey}"]`)).toHaveFocus()
    expect(line.nextElementSibling).toHaveTextContent(/^não calculado$/)
  })

  it('marks the followers of an account that X shows rounded', async () => {
    const rounded = [
      { name: 'Fathom', followers: 12_300, countsApproximate: true },
      { name: 'Fireflies', followers: 45_600, countsApproximate: false },
    ].map(({ name, ...profile }) =>
      buildCompetitor({ name, profile: { url: null, ...profile } as XProfile }),
    )
    renderXRounds([buildRound({ competitors: rounded })], {
      indicators: buildIndicators({ indicators: rounded.map(({ name }) => buildMedian(name)) }),
    })

    const ruler = await screen.findByRole('group', { name: 'Régua de partida' })

    expect(ruler).toHaveTextContent(
      'Fathom (≈ 12,3 mil seguidores, 30 posts na conta) e Fireflies (45.600 seguidores, 30 posts na conta).',
    )
  })

  it('says the ruler needs two saved accounts', async () => {
    const { section } = await renderSection({ competitors: [competitors[0]] }, [
      buildMedian('tl;dv'),
    ])

    expect(
      await section.findByText('A régua precisa de duas contas gravadas'),
    ).toBeInTheDocument()
  })
})
