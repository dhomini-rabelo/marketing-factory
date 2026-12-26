import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TiktokEvidenceMarket, TiktokEvidenceWarning, TiktokStatementKind } from '@/api/models/tiktok-round-data'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'

describe('EvidenceView', () => {
  it('shows a web evidence with source, dates, market, warnings and fact mark', () => {
    const evidence = makeTiktokWebEvidence({
      statement: '82 million users',
      translation: '82 milhões de usuários',
      sourceName: 'TikTok Newsroom',
      url: 'https://newsroom.tiktok.com/pt-br',
      publishedAt: '2026-02-10',
      readAt: '2026-12-24',
      market: TiktokEvidenceMarket.UNSTATED,
      warnings: [TiktokEvidenceWarning.INTERESTED_SOURCE, TiktokEvidenceWarning.REUSED],
    })

    const { container } = render(<EvidenceView evidence={evidence} />)

    expect(screen.getByText('82 million users')).toBeInTheDocument()
    expect(screen.getByText('Tradução: 82 milhões de usuários')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'TikTok Newsroom' })).toHaveAttribute('href', evidence.url)
    expect(screen.getByText('fonte real')).toBeInTheDocument()
    expect(screen.getByText('Fato')).toBeInTheDocument()
    expect(container).toHaveTextContent('publicado em 10/02/2026')
    expect(container).toHaveTextContent('lido em 24/12/2026')
    expect(container).toHaveTextContent('país não informado')
    expect(container).toHaveTextContent('fonte interessada')
    expect(container).toHaveTextContent('reaproveitado')
  })

  it('says "sem data" and does not link an address that is not from the web', () => {
    const evidence = makeTiktokWebEvidence({
      sourceName: 'Fonte',
      url: 'javascript:alert(1)',
      kind: TiktokStatementKind.HYPOTHESIS,
    })

    const { container } = render(<EvidenceView evidence={evidence} />)

    expect(container).toHaveTextContent('sem data')
    expect(screen.getByText('Hipótese')).toBeInTheDocument()
    expect(screen.getByText('Fonte')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows a real annotation with tool and date and without a seal', () => {
    const evidence = makeTiktokAnnotationEvidence({
      tool: 'TikTok One',
      collectedAt: '2026-12-04',
      url: 'https://ads.tiktok.com/x',
    })

    const { container } = render(<EvidenceView evidence={evidence} linkLabel="ver anúncio" />)

    expect(container).toHaveTextContent('TikTok One · visto em 04 dez')
    expect(screen.getByText('Fato')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'ver anúncio' })).toHaveAttribute('href', evidence.url)
    expect(screen.queryByText('exemplo')).not.toBeInTheDocument()
    expect(screen.queryByText('fonte real')).not.toBeInTheDocument()
  })

  it('marks an example annotation and an example evidence as "exemplo"', () => {
    render(
      <>
        <EvidenceView evidence={makeTiktokAnnotationEvidence({ example: true })} />
        <EvidenceView evidence={{ origin: 'example', statement: 'número inventado para o desenho' }} />
      </>,
    )

    expect(screen.getAllByText('exemplo')).toHaveLength(2)
    expect(screen.getByText('número inventado para o desenho')).toBeInTheDocument()
  })
})

describe('ExampleLine', () => {
  it('only shows when some evidence is an example', () => {
    const { rerender } = render(<ExampleLine evidences={[makeTiktokWebEvidence()]}>Parte com exemplo</ExampleLine>)

    expect(screen.queryByText('Parte com exemplo')).not.toBeInTheDocument()

    rerender(
      <ExampleLine evidences={[makeTiktokAnnotationEvidence({ example: true })]}>Parte com exemplo</ExampleLine>,
    )

    expect(screen.getByText('Parte com exemplo')).toBeInTheDocument()
    expect(screen.getByText('exemplo')).toBeInTheDocument()
  })
})

describe('ValueText', () => {
  it('writes the reason of a missing value and keeps it in the title when there is a fallback', () => {
    render(
      <>
        <ValueText value="12 mil" />
        <ValueText value={{ missing: 'a página não traz' }} />
        <ValueText value={{ missing: 'o site bloqueou' }} fallback="sem dado" />
      </>,
    )

    expect(screen.getByText('12 mil')).toBeInTheDocument()
    expect(screen.getByText('não coletado: a página não traz')).toBeInTheDocument()
    expect(screen.getByText('sem dado')).toHaveAttribute('title', 'não coletado: o site bloqueou')
  })
})
