import { screen, within } from '@testing-library/react'
import type { ReactElement } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { type XIndicators, type XRound, XTool } from '@/api/models/x'
import {
  type XEvidence,
  XEvidenceKind,
  XSignalDocumentSource,
} from '@/api/models/x-round-document'
import { XSignalKind, XSignalOrigin } from '@/api/models/x-competitor'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { buildFoundCompetitor, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { buildIndicators, PROJECT_ID } from '@/pages/x/__tests__/x-render-page'
import { buildCompetitor, buildIndicator, buildRound } from '@/pages/x/__tests__/x-util-fixtures'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XIndicatorValue } from '@/pages/x/components/common/x-indicator-value'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XSignalDrawer } from '@/pages/x/components/common/x-signal-drawer'
import { XWeeklyRhythm } from '@/pages/x/components/competitor/limits/x-weekly-rhythm'
import { XKeyNumbers } from '@/pages/x/components/competitor/summary/x-key-numbers'
import { XNavigationProvider } from '@/pages/x/components/x-navigation-provider'
import { XChapterContext } from '@/pages/x/contexts/x-chapter-context'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { XRoundContext } from '@/pages/x/contexts/x-round-context'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { nameXIndicator } from '@/pages/x/utils/x-indicator-name'

const POST_URL = 'https://x.com/fathom/status/1'
const LONG_TEXT = `Launch ${'a'.repeat(120)}`
const FOLLOWERS = 'competitor/Fathom/followers'

const signal = {
  id: 's1',
  kind: XSignalKind.COMPLAINT,
  quote: 'Too expensive for small teams',
  quotePt: 'Caro demais para times pequenos',
  language: 'en',
  topic: 'Preço',
  date: '2026-05-11',
  origin: XSignalOrigin.REPLY,
  sourceUrl: 'https://x.com/someone/status/9',
}

const round = buildRound({
  competitors: [
    buildCompetitor({
      name: 'Fathom',
      posts: [{ url: POST_URL, text: LONG_TEXT, publishedAt: '2026-05-10' }],
      representatives: [{ name: 'Ana', url: 'https://x.com/ana', posts: [] }],
      signals: [signal],
    } as never),
  ],
})

type RenderOptions = {
  round?: XRound
  indicators?: XIndicators | null
}

function CurrentTab() {
  const { focusTarget, companyName } = useXNavigation()
  return (
    <output aria-label="Aba atual">
      {focusTarget?.chapterId === 'companies' ? companyName : focusTarget?.chapterId}
    </output>
  )
}

function renderInRound(ui: ReactElement, options: RenderOptions = {}) {
  const current = options.round ?? round
  const indicators =
    options.indicators === null ? undefined : (options.indicators ?? buildIndicators())
  const value = {
    projectId: PROJECT_ID,
    summary: current,
    round: current,
    indicators,
    areIndicatorsFailed: !indicators,
  }

  return renderWithProviders(
    <XNavigationProvider>
      <XRoundContext.Provider value={value}>
        <XChapterContext.Provider value="companies">{ui}</XChapterContext.Provider>
        <CurrentTab />
      </XRoundContext.Provider>
    </XNavigationProvider>,
  )
}

const signalEvidence: XEvidence = {
  kind: XEvidenceKind.SIGNAL,
  source: XSignalDocumentSource.COMPETITOR,
  competitor: 'Fathom',
  id: 's1',
}

const followers = buildIndicators({
  previousRoundId: 'round-0',
  indicators: [buildIndicator({ key: FOLLOWERS, value: 900, previous: 600, sample: 1 })],
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('XProofList', () => {
  it('shows the start of a post and opens it with the focus on it', async () => {
    const { user } = renderInRound(
      <>
        <XProofList evidence={[{ kind: XEvidenceKind.POST, url: POST_URL }]} />
        <XDetails focusKey={buildXPostFocusKey(POST_URL)} summary="O post">
          Corpo
        </XDetails>
      </>,
    )
    const proof = screen.getByRole('button', { name: /^Launch/ })
    const details = screen.getByRole('group')

    expect(proof).toHaveTextContent(`${LONG_TEXT.slice(0, 90)}… · 10/05/2026 · Fathom`)
    expect(details).not.toHaveAttribute('open')

    await user.click(proof)

    expect(screen.getByLabelText('Aba atual')).toHaveTextContent('Fathom')
    expect(details).toHaveAttribute('open')
    expect(details).toHaveFocus()
  })

  it('shows a signal and opens the panel of its topic', async () => {
    const { user } = renderInRound(<XProofList evidence={[signalEvidence]} />)
    const proof = screen.getByRole('button', { name: /Too expensive/ })

    expect(proof).toHaveTextContent('Caro demais para times pequenos')

    await user.click(proof)

    const panel = within(screen.getByRole('dialog', { name: 'Preço' }))
    expect(panel.getByText('Reclamação · 11/05/2026 · resposta · Fathom')).toBeInTheDocument()
    expect(panel.getByRole('link', { name: 'Abrir no X' })).toHaveAttribute(
      'href',
      signal.sourceUrl,
    )
  })

  it('shows the name, the value and the sample of a number and goes to it', async () => {
    const { user } = renderInRound(
      <>
        <XProofList evidence={[{ kind: XEvidenceKind.INDICATOR, key: FOLLOWERS }]} />
        <XIndicatorValue indicatorKey={FOLLOWERS} />
      </>,
      { indicators: followers },
    )
    const proof = screen.getByRole('button', { name: new RegExp(nameXIndicator(FOLLOWERS)) })

    expect(proof).toHaveTextContent('900 · amostra 1')

    await user.click(proof)

    expect(screen.getByLabelText('Aba atual')).toHaveTextContent('Fathom')
    expect(document.querySelector('[data-indicator]')).toHaveFocus()
  })

  it('focuses a number shown twice only on the key numbers', async () => {
    const key = buildXCompetitorKey(NAME, 'postsPerWeek')
    const competitor = buildFoundCompetitor()
    const { user } = renderInRound(
      <>
        <XProofList evidence={[{ kind: XEvidenceKind.INDICATOR, key }]} />
        <XKeyNumbers competitor={competitor} />
        <XWeeklyRhythm competitor={competitor} />
      </>,
      { indicators: buildIndicators({ indicators: [buildIndicator({ key, value: 3 })] }) },
    )
    const [keyNumber, rhythmNumber] = document.querySelectorAll(`[data-indicator="${key}"]`)
    expect(rhythmNumber).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: new RegExp(nameXIndicator(key)) }))

    expect(keyNumber).toHaveFocus()
  })

  it('links a profile to X and does not click a proof that is gone', () => {
    renderInRound(
      <XProofList
        evidence={[
          { kind: XEvidenceKind.POST, url: 'https://x.com/ana' },
          { kind: XEvidenceKind.POST, url: 'https://x.com/gone/status/404' },
        ]}
      />,
    )

    expect(screen.getByRole('link', { name: 'Perfil de Ana' })).toHaveAttribute('target', '_blank')
    expect(screen.getByText('prova não está mais gravada')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})

describe('XDrawer', () => {
  async function openPanel() {
    const view = renderInRound(<XProofList evidence={[signalEvidence]} />)
    const opener = screen.getByRole('button', { name: /Too expensive/ })
    await view.user.click(opener)
    return { ...view, opener }
  }

  it('closes with Escape and gives the focus back to what opened it', async () => {
    const { user, opener } = await openPanel()

    expect(screen.getByRole('button', { name: 'Fechar' })).toHaveFocus()

    await user.keyboard('{Escape}')

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(opener).toHaveFocus()
  })

  it('keeps the focus inside while tabbing', async () => {
    const { user } = await openPanel()
    const closeButton = screen.getByRole('button', { name: 'Fechar' })
    const link = screen.getByRole('link', { name: 'Abrir no X' })

    await user.tab()
    expect(link).toHaveFocus()

    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.tab({ shift: true })
    expect(link).toHaveFocus()
  })

  it('closes with a click outside', async () => {
    const { user } = await openPanel()

    await user.click(screen.getByRole('dialog').previousElementSibling as Element)

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('says how many signals were saved when none is about the topic', () => {
    renderInRound(<XSignalDrawer topic="Suporte" competitorName="Fathom" onClose={vi.fn()} />)

    expect(screen.getByRole('dialog', { name: 'Suporte · Fathom' })).toHaveTextContent(
      '1 sinais gravados, nenhum sobre este assunto',
    )
  })

  it('lists the signals of a topic recorded with other case or outer spaces', () => {
    const signals = [
      { ...signal, topic: ' Preço ', brandReplied: null, itemUrl: null },
      { ...signal, id: 's2', topic: 'preço', brandReplied: null, itemUrl: null },
    ]
    renderInRound(<XSignalDrawer topic=" Preço " competitorName="Fathom" onClose={vi.fn()} />, {
      round: buildRound({ competitors: [buildCompetitor({ name: 'Fathom', signals })] }),
    })

    const panel = screen.getByRole('dialog', { name: 'Preço · Fathom' })

    expect(within(panel).getAllByRole('listitem')).toHaveLength(2)
  })
})

describe('XIndicatorValue', () => {
  it('shows the change from the previous round only where it is asked for', () => {
    renderInRound(
      <>
        <p>
          <XIndicatorValue indicatorKey={FOLLOWERS} showChange />
        </p>
        <p>
          <XIndicatorValue indicatorKey={FOLLOWERS} />
        </p>
      </>,
      { indicators: followers },
    )
    const [withChange, withoutChange] = document.querySelectorAll('[data-indicator]')

    expect(withChange).toHaveTextContent(/^900\(\+300\)$/)
    expect(withoutChange).toHaveTextContent(/^900$/)
  })

  it('shows no change in a first collection', () => {
    renderInRound(<XIndicatorValue indicatorKey={FOLLOWERS} showChange />, {
      indicators: { ...followers, previousRoundId: null },
    })

    expect(document.querySelector('[data-indicator]')).toHaveTextContent(/^900$/)
  })

  it('hints that a number without a previous value cannot be compared', () => {
    renderInRound(<XIndicatorValue indicatorKey={FOLLOWERS} showChange />, {
      indicators: buildIndicators({
        previousRoundId: 'round-0',
        indicators: [buildIndicator({ key: FOLLOWERS, value: 900, previous: null })],
      }),
    })

    expect(screen.getByTitle('não comparável com a rodada anterior')).toHaveTextContent(/^900$/)
  })

  it.each<[string, XIndicators | null]>([
    ['não calculado', buildIndicators()],
    ['não foi possível carregar', null],
  ])('says "%s" when there is no number', (text, indicators) => {
    renderInRound(<XIndicatorValue indicatorKey={FOLLOWERS} />, { indicators })

    expect(document.querySelector('[data-indicator]')).toHaveTextContent(text)
  })
})

describe('common texts', () => {
  it('names the two seals', () => {
    renderInRound(
      <>
        <XSeal kind="reading" />
        <XSeal kind="hypothesis" />
      </>,
    )

    expect(screen.getByText('Interpretação da coleta')).toBeInTheDocument()
    expect(screen.getByText('Hipótese')).toBeInTheDocument()
  })

  it('shows the original text in its language, the translation and the cut warning', () => {
    renderInRound(<XQuote text="Hello" language="en" translation="Olá" isTruncated />)

    expect(screen.getByText('Hello')).toHaveAttribute('lang', 'en')
    expect(screen.getByText('Olá')).toHaveAttribute('lang', 'pt-BR')
    expect(screen.getByText('texto cortado')).toBeInTheDocument()
  })

  it('turns only web addresses into links', () => {
    renderInRound(
      <>
        <XExternalLink href="https://x.com/ana">Perfil</XExternalLink>
        <XExternalLink href="javascript:alert(1)">Script</XExternalLink>
      </>,
    )

    expect(screen.getByRole('link', { name: 'Perfil' })).toHaveAttribute('target', '_blank')
    expect(screen.queryByRole('link', { name: 'Script' })).not.toBeInTheDocument()
    expect(screen.getByText('Script')).toBeInTheDocument()
  })

  it('gives the saved reason of an empty detail', () => {
    const limits = { missing: [{ field: 'replies', reason: 'X não mostrou' }] } as never
    renderInRound(<XReason field="replies" limits={limits} />)

    expect(screen.getByText('X não mostrou')).toBeInTheDocument()
  })

  it('says that an old sample did not read the detail', () => {
    renderInRound(<XReason field="replies" />, {
      round: buildRound({ tool: XTool.CLAUDE_CODE }),
    })

    expect(screen.getByText('não fazia parte desta leitura')).toBeInTheDocument()
  })
})
