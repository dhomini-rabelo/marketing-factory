import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import {
  TiktokCertainty,
  TiktokEvidenceMarket,
  TiktokEvidenceWarning,
  TiktokMarket,
  TiktokStatementKind,
  TiktokTone,
  type TiktokChapterOpening,
} from '@/api/models/tiktok-round-data'
import {
  makeTiktokAd,
  makeTiktokAnnotationEvidence,
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listAdItems } from '@/pages/channel/tiktok/utils/annotated-items'
import { tallyBy } from '@/pages/channel/tiktok/utils/tally-sheets'
import { renderTiktokRound } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { ChapterOpening } from '@/pages/channel/tiktok/components/shared/chapter-opening'
import { ChapterPart } from '@/pages/channel/tiktok/components/shared/chapter-part'
import { ItemQuote } from '@/pages/channel/tiktok/components/shared/item-quote'
import { MarketPair } from '@/pages/channel/tiktok/components/shared/market-pair'
import { OpenList } from '@/pages/channel/tiktok/components/shared/open-list'
import { OpenTable } from '@/pages/channel/tiktok/components/shared/open-table'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { ExampleLine } from '@/pages/channel/tiktok/components/shared/example-line'
import { TallyList } from '@/pages/channel/tiktok/components/shared/tally-list'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import { ReadNote } from '@/pages/channel/tiktok/components/shared/read-note'
import { readInstantSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'

function makeItems(publishers: string[]) {
  const data = makeTiktokRoundData()
  const ads = publishers.map((advertiser, index) =>
    makeTiktokAd({ advertiser, opening: `abertura ${index + 1}` }),
  )

  return listAdItems({ ...data, content: { ...data.content, ads } }, TiktokMarket.BRAZIL)
}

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

  it('does not mark as fact a quote that was not checked', () => {
    const evidence = makeTiktokWebEvidence({
      kind: TiktokStatementKind.FACT,
      warnings: [TiktokEvidenceWarning.UNCHECKED_QUOTE],
    })

    const { container } = render(<EvidenceView evidence={evidence} />)

    expect(container).toHaveTextContent('frase não conferida')
    expect(screen.queryByText('Fato')).not.toBeInTheDocument()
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

    expect(container).toHaveTextContent('TikTok One · visto em 04/12/2026')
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

const OPENING: TiktokChapterOpening = {
  question: 'Qual é o tamanho do mercado?',
  answers: { brazil: 'Resposta do Brasil', abroad: 'Resposta do exterior' },
  certainty: TiktokCertainty.MEDIUM,
  certaintyReason: 'Uma fonte aberta sem interesse.',
  unknowns: Array.from({ length: 6 }, (_, index) => ({ item: `lacuna ${index + 1}`, searchedIn: 'site oficial' })),
}

describe('ChapterOpening', () => {
  it('opens with question, both markets, certainty, unknowns and shortcuts that scroll', async () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView

    renderTiktokRound(
      <>
        <ChapterOpening opening={OPENING} shortcuts={[{ id: 'mercado-uso', label: 'Uso' }]} />
        <ChapterPart id="mercado-uso" title="Uso" note="quem usa">
          conteúdo
        </ChapterPart>
      </>,
    )

    expect(screen.getByText('Qual é o tamanho do mercado?')).toBeInTheDocument()
    expect(screen.getByText('Resposta do Brasil')).toBeInTheDocument()
    expect(screen.getByText('Resposta do exterior')).toBeInTheDocument()
    expect(screen.getByText('Certeza média.')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(5)

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 1' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(6)
    expect(screen.getByRole('button', { name: 'mostrar menos' })).toBeInTheDocument()

    await userEvent.click(within(screen.getByRole('navigation')).getByRole('button', { name: 'Uso' }))

    expect(scrollIntoView).toHaveBeenCalled()
  })

  it('says it was not found and keeps the shortcuts when there is no opening', () => {
    renderTiktokRound(<ChapterOpening opening={null} shortcuts={[{ id: 'mercado-uso', label: 'Uso' }]} />)

    expect(screen.getByText('não achado nas páginas abertas')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Uso' })).toBeInTheDocument()
  })
})

describe('MarketPair', () => {
  it('draws Brazil and abroad apart', () => {
    render(<MarketPair title="Preços">{(market) => <span>itens de {market}</span>}</MarketPair>)

    expect(screen.getByRole('heading', { level: 4, name: 'Preços' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Preços: Brasil' })).getByText('itens de brazil')).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Preços: Exterior' })).getByText('itens de abroad')).toBeInTheDocument()
  })
})

describe('OpenList', () => {
  const items = Array.from({ length: 6 }, (_, index) => ({
    id: `claim-${index}`,
    tag: 'Regra',
    title: `item ${index + 1}`,
    note: 'uma fonte',
    evidences: [{ ...makeTiktokWebEvidence({ statement: `frase ${index + 1}` }), product: 'Produto citado' }],
  }))

  it('shows five items, the rest on demand, and each with its evidences', async () => {
    render(<OpenList heading="Queixas" items={items} emptyText="nada" />)

    expect(screen.getByRole('heading', { name: 'Queixas' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(5)
    expect(screen.getByText('frase 1')).toBeInTheDocument()
    expect(screen.getAllByText('Produto citado')).toHaveLength(5)

    await userEvent.click(screen.getByRole('button', { name: 'ver mais 1' }))

    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })

  it('writes the empty text instead of disappearing', () => {
    render(<OpenList heading="Queixas" items={[]} emptyText="não achado nas páginas abertas" />)

    expect(screen.getByRole('heading', { name: 'Queixas' })).toBeInTheDocument()
    expect(screen.getByText('não achado nas páginas abertas')).toBeInTheDocument()
  })
})

describe('OpenTable', () => {
  const columns = [{ label: 'Plano' }, { label: 'Preço' }]

  it('opens and closes the source of a row', async () => {
    const evidences = [makeTiktokWebEvidence({ statement: 'free plan' })]
    const rows = [{ id: 'free', label: 'Grátis', cells: ['Grátis', 'R$ 0'], evidences }]

    render(<OpenTable label="Preços" columns={columns} rows={rows} emptyText="nada" />)

    expect(screen.getByRole('columnheader', { name: 'Fonte' })).toBeInTheDocument()
    expect(screen.queryByText('free plan')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'ver fonte: Grátis' }))

    expect(screen.getByText('free plan')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'fechar: Grátis' }))

    expect(screen.queryByText('free plan')).not.toBeInTheDocument()
  })

  it('writes the empty text when there is no row', () => {
    render(<OpenTable label="Preços" columns={columns} rows={[]} emptyText="preço não visto" />)

    expect(screen.getByText('preço não visto')).toBeInTheDocument()
  })
})

describe('WideTable', () => {
  it('draws a labelled table with its columns', () => {
    render(
      <WideTable label="Medidas" columns={[{ label: 'Medida' }]}>
        <tr>
          <td>usuários</td>
        </tr>
      </WideTable>,
    )

    expect(within(screen.getByRole('table', { name: 'Medidas' })).getByRole('cell', { name: 'usuários' })).toBeInTheDocument()
  })
})

describe('ItemQuote', () => {
  it('quotes the opening with publisher, format and a link when there is an address', () => {
    const [item] = makeItems(['@marca'])
    const evidence = makeTiktokAnnotationEvidence({ url: 'https://ads.tiktok.com/x' })

    render(<ItemQuote item={{ ...item, evidence }} />)

    expect(screen.getByText('“abertura 1”')).toBeInTheDocument()
    expect(screen.getByText('@marca')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'abrir' })).toHaveAttribute('href', evidence.url)
  })
})

describe('TallyList', () => {
  it('counts the rows with flags, small sample and the quotes of each', () => {
    const tally = tallyBy(makeItems(['reunião', 'reunião', 'ata']), (item) => item.publisher)

    render(
      <TallyList
        title="Temas"
        tally={tally}
        options={{ flagsSeenOnce: true, quotes: 2, labels: { ata: 'Ata automática' } }}
      />,
    )

    expect(screen.getByRole('heading', { name: 'Temas' })).toBeInTheDocument()
    expect(screen.getByText('amostra pequena')).toBeInTheDocument()
    expect(screen.getByText('2 de 3 (2 anúncios, 0 vídeos)')).toBeInTheDocument()
    expect(screen.getByText('Ata automática')).toBeInTheDocument()
    expect(screen.getByText('visto uma vez')).toBeInTheDocument()
    expect(screen.getByText('ver mais 1 frase')).toBeInTheDocument()
    expect(screen.queryByText('poucos para comparar')).not.toBeInTheDocument()
  })

  it('keeps the other rows behind "ver mais" and counts unknown and absent apart', () => {
    const values = ['a', 'b', 'c', TiktokTone.UNKNOWN, '']
    const items = makeItems(values)
    const tally = tallyBy(items, (item) => item.publisher)

    render(<TallyList tally={tally} options={{ visibleRows: 2, flagsTooFew: true }} />)

    expect(screen.getByText('ver mais 1')).toBeInTheDocument()
    expect(screen.getAllByText('poucos para comparar')).toHaveLength(3)
    expect(screen.getByText('não dá para saber', { selector: 'p' })).toBeInTheDocument()
    expect(screen.getByText('1 de 5, contado à parte')).toBeInTheDocument()
    expect(screen.getByText('sem texto na tela')).toBeInTheDocument()
    expect(screen.queryByText('amostra pequena')).not.toBeInTheDocument()
  })

  it('says there is no data when nothing was annotated', () => {
    render(<TallyList tally={tallyBy([], () => null)} />)

    expect(screen.getByText('sem dado: nada anotado neste mercado')).toBeInTheDocument()
    expect(screen.queryByText('amostra pequena')).not.toBeInTheDocument()
  })
})

function toReadDay(date: string): number {
  return toBrazilDay(readInstantSeconds(`${date}T12:00:00-03:00`))
}

describe('read note', () => {
  it.each([
    [['2026-12-24', '2026-12-24'], 'lido em 24/12/2026 · perfis salvos'],
    [['2026-12-24', '2026-12-22'], 'lido entre 22/12/2026 e 24/12/2026 · perfis salvos'],
  ])('dates the reading of the pages read on %j', (dates, text) => {
    render(<ReadNote readDays={dates.map(toReadDay)}>perfis salvos</ReadNote>)

    expect(screen.getByText(text)).toBeInTheDocument()
    expect(screen.getByText('fonte real')).toBeInTheDocument()
  })

  it('draws nothing when no page was read', () => {
    const { container } = render(<ReadNote readDays={[]}>perfis salvos</ReadNote>)

    expect(container).toBeEmptyDOMElement()
  })
})
