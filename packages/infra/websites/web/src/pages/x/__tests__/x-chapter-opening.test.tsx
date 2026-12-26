import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { XStageStatus, type XRound } from '@/api/models/x'
import { XSpeakerInterest } from '@/api/models/x-competitor'
import {
  XCertainty,
  XConclusionChapter,
  XEvidenceKind,
} from '@/api/models/x-round-document'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XNavigationContext } from '@/pages/x/contexts/x-navigation-context'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { XSearchFailure } from '@/pages/x/utils/x-chapter-gaps'
import {
  getXBrandResponseLabel,
  getXInterestLabel,
  getXSwitchLabel,
} from '@/pages/x/utils/x-labels'
import {
  buildCompetitor,
  buildRound,
  buildSummary,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'

const competitor = buildCompetitor({
  summary: [{ claim: 'Comparam com o Fathom', evidenceUrls: [], useForUs: 'Falar de preço' }],
})

const synthesis = buildSynthesis({
  conclusions: [1, 2, 3].map((number) => ({
    chapter: XConclusionChapter.MENTIONS,
    title: `Conclusão ${number}`,
    support: 'Apoio da conclusão',
    certainty: XCertainty.MEDIUM,
    certaintyReason: 'Só uma empresa foi lida.',
    limit: 'Vale para inglês',
    evidence: [{ kind: XEvidenceKind.MENTION, url: 'https://x.com/a/status/1' }],
  })),
})

function renderChapter(round: XRound) {
  const value = {
    projectId: 'p1',
    summary: buildSummary(),
    round,
    indicators: undefined,
    areIndicatorsFailed: false,
  }

  render(
    <XNavigationContext.Provider value={{ openProof: () => {} } as never}>
      <XRoundContext.Provider value={value}>
        <XChapter id="mentions" />
      </XRoundContext.Provider>
    </XNavigationContext.Provider>,
  )

  return within(screen.getByRole('region', { name: 'O que falam' }))
}

describe('x chapter opening', () => {
  it('answers with up to two synthesis conclusions, with certainty, limit and proofs', async () => {
    const chapter = renderChapter(buildRound({ competitors: [competitor], synthesis }))

    expect(chapter.getByText('Conclusão 1')).toBeInTheDocument()
    expect(chapter.getByText('Conclusão 2')).toBeInTheDocument()
    expect(chapter.queryByText('Conclusão 3')).not.toBeInTheDocument()
    expect(chapter.getAllByText('Certeza média. Só uma empresa foi lida.')).toHaveLength(2)
    expect(chapter.getAllByText('Limite: Vale para inglês')).toHaveLength(2)
    expect(chapter.queryByText('Comparam com o Fathom')).not.toBeInTheDocument()

    await userEvent.click(chapter.getAllByRole('button', { name: 'Ver 1 prova' })[0])

    expect(chapter.getByRole('list', { name: 'Provas' })).toBeInTheDocument()
  })

  it('without synthesis answers with each company sentence and no certainty', () => {
    const chapter = renderChapter(buildRound({ competitors: [competitor] }))

    expect(chapter.getByText('tl;dv')).toBeInTheDocument()
    expect(chapter.getByText('Comparam com o Fathom')).toBeInTheDocument()
    expect(
      chapter.getByText('Leitura de cada empresa. A conclusão do mercado entra com a síntese.'),
    ).toBeInTheDocument()
    expect(chapter.queryByText(/Certeza/)).not.toBeInTheDocument()
    expect(chapter.queryByText('Falar de preço')).not.toBeInTheDocument()
  })

  it('says it cannot answer yet and which step is missing', () => {
    const chapter = renderChapter(buildRound())

    expect(
      chapter.getByText('O que o público diz de cada empresa, e quem diz tem interesse?'),
    ).toBeInTheDocument()
    expect(chapter.getByText('Ainda não dá para responder.')).toBeInTheDocument()
    expect(chapter.getByText('Falta ler as empresas.')).toBeInTheDocument()
    expect(chapter.queryByText(/Certeza/)).not.toBeInTheDocument()
  })
})

describe('x part state', () => {
  const renderPart = (props: {
    stage?: XStageStatus
    hasData?: boolean
    searchFailure?: XSearchFailure
  }) =>
    render(
      <XPartState
        what="as trocas"
        stage={XStageStatus.DONE}
        hasData={false}
        companies={{ read: 1, total: 6 }}
        {...props}
      >
        <p>0 trocas</p>
      </XPartState>,
    )

  it.each([
    [XStageStatus.NOT_STARTED, 'Ainda não lido. Vai mostrar as trocas.'],
    [XStageStatus.INTERRUPTED, 'Leitura interrompida. Vai mostrar as trocas.'],
    [XStageStatus.DONE, 'Procuramos e não achamos as trocas.'],
  ])('without data in a %s stage says so instead of showing zero', (stage, text) => {
    renderPart({ stage })

    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.queryByText('0 trocas')).not.toBeInTheDocument()
  })

  it.each([
    [XSearchFailure.FAILED, 'A busca não funcionou. Não dá para dizer que não existe.'],
    [XSearchFailure.FALLBACK, 'A busca não funcionou; usamos uma busca alternativa.'],
  ])('explains a %s search and never says nothing was found', (searchFailure, text) => {
    renderPart({ searchFailure })

    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.queryByText(/não achamos|0 trocas/)).not.toBeInTheDocument()
  })

  it('shows the data with the companies read, the interruption and the fallback note', () => {
    renderPart({
      hasData: true,
      stage: XStageStatus.INTERRUPTED,
      searchFailure: XSearchFailure.FALLBACK,
    })

    expect(screen.getByText('0 trocas')).toBeInTheDocument()
    expect(screen.getByText('1 de 6 empresas lidas · leitura interrompida')).toBeInTheDocument()
    expect(
      screen.getByText('A busca não funcionou; usamos uma busca alternativa.'),
    ).toBeInTheDocument()
  })
})

describe('x mention seals', () => {
  it('labels interest, brand response and switch without filling what was not checked', () => {
    expect(getXInterestLabel(null)).toBe('interesse não conferido')
    expect(
      getXInterestLabel({ interest: XSpeakerInterest.VENDOR } as never),
    ).toBe('vende concorrente ou serviço')
    expect(getXBrandResponseLabel(null, '2026-12-26')).toBe('resposta não conferida')
    expect(
      getXBrandResponseLabel({ status: 'none_public' } as never, '2026-12-26T10:00:00.000Z'),
    ).toBe('sem resposta pública até 26/12/2026')
    expect(
      getXBrandResponseLabel({ status: 'replied', by: 'person' } as never, '2026-12-26'),
    ).toBe('alguém da empresa respondeu')
    expect(getXSwitchLabel({ status: 'switched', to: 'Fathom' } as never)).toBe('trocou por Fathom')
    expect(getXSwitchLabel({ status: 'threatens', to: null } as never)).toBe('ameaça trocar')
  })
})
