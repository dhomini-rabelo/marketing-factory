import { describe, expect, it } from 'vitest'

import { buildCoverage } from '@/pages/reddit/utils/build-coverage'
import { buildPartView } from '@/pages/reddit/utils/build-part-view'
import { parseResearchPart } from '@/pages/reddit/utils/parse-research-part'
import { toPlainText } from '@/pages/reddit/utils/to-plain-text'

const knownSlugs = new Set<string>()

function view(lines: string[], isSynthesis = false) {
  return buildPartView(parseResearchPart(['# Parte', '', ...lines].join('\n')), { isSynthesis, knownSlugs })
}

function segmentsOf(lines: string[], isSynthesis = false) {
  return view(lines, isSynthesis).groups.flatMap((group) => (group.kind === 'content' ? group.segments : []))
}

function tally(side: string, ...items: string[]) {
  return [
    `<!-- bloco: contagem | lado: ${side} -->`,
    '| Item | Contagem | Frase literal | Tradução | Fonte |',
    '|---|---|---|---|---|',
    ...items.map((item) => `| ${item} | 1 de 9 | "demora" | — | caderno |`),
    '',
  ]
}

const table = ['| Pão | Preço |', '|---|---|', '| broa | 4 |', '']
const warning = ['<!-- bloco: aviso -->', '> Amostra pequena.', '']

describe('buildPartView', () => {
  it('pairs Brasil and Exterior with a warning in between, Brasil first', () => {
    const segments = segmentsOf([...tally('exterior', 'queue'), ...warning, ...tally('brasil', 'fila')])

    expect(segments.map((segment) => segment.kind)).toEqual(['pair', 'warning'])
    expect(segments[0]).toMatchObject({ tallies: [{ label: 'Brasil' }, { label: 'Exterior' }] })
  })

  it('does not pair a tally with another of the same side', () => {
    const segments = segmentsOf([...tally('brasil', 'fila'), ...tally('brasil', 'preço')])

    expect(segments.map((segment) => segment.kind)).toEqual(['tally', 'tally'])
  })

  it('splits a long tally and keeps apart rows and gaps separate', () => {
    const items = ['um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'não dá para saber o motivo']
    const [segment] = segmentsOf([
      ...tally('unico', ...items).slice(0, -1),
      '| lacuna | — | não coletado | — | — |',
    ])

    if (segment.kind !== 'tally') throw new Error('expected a tally')
    expect(segment.tally.rows).toHaveLength(5)
    expect(segment.tally.hiddenRows).toHaveLength(2)
    expect(segment.tally.apartRows).toHaveLength(1)
    expect(segment.tally.gaps.map((cells) => cells.map(toPlainText))).toEqual([['não coletado']])
    expect(segment.tally.rows[0]).toMatchObject({
      isSingleSighting: true,
      translation: null,
      quote: { kind: 'quoted', text: [{ kind: 'text', text: 'demora' }] },
    })
  })

  it('closes the table with a source note and opens the next one with the other text', () => {
    const segments = segmentsOf([...table, 'Fonte: caderno.', '', ...table, '', 'Sobre a próxima.', '', ...table])

    expect(segments).toHaveLength(3)
    expect(segments[0]).toMatchObject({ outro: [{ kind: 'paragraph' }] })
    expect(segments[1]).toMatchObject({ intro: [], outro: [] })
    expect(segments[2]).toMatchObject({ intro: [{ kind: 'paragraph' }] })
  })

  it('keeps text with no card around it in its own prose segment', () => {
    expect(segmentsOf(['Só texto.'])).toMatchObject([{ kind: 'prose', blocks: [{ kind: 'paragraph' }] }])
  })

  it('folds a record table only when it has more columns than shown', () => {
    const segments = segmentsOf(['<!-- bloco: ficha | visiveis: 1 -->', ...table, '<!-- bloco: ficha | visiveis: 2 -->', ...table])

    expect(segments).toMatchObject([{ table: { visibleColumns: 1 } }, { table: { visibleColumns: null } }])
  })

  it('numbers consecutive analyses in one set and orders their details', () => {
    const analysis = [
      '**Tamanho:** 3 de 9',
      '**Evidência:** caderno',
      '**Por quê (inferência):** pressa',
      '**Exceção:** feriado',
      '**O que significa no mercado:** abrir cedo',
      '**Confiança:** Média, pouca amostra',
      '**Extra:** sobra',
    ]
    const lines = ['### Um', ...analysis, '', '### Dois', ...analysis]
    const [inPart] = segmentsOf(lines)
    const [inSynthesis] = segmentsOf(lines, true)

    if (inPart.kind !== 'analyses' || inSynthesis.kind !== 'analyses') throw new Error('expected analyses')
    expect(inPart.cards.map((card) => card.number)).toEqual([1, 2])
    expect(inPart.cards[0]).toMatchObject({ reasoning: null, confidence: { level: 'média' } })
    expect(inPart.cards[0].details.map((detail) => detail.label)).toEqual([
      'Evidência',
      'Por quê (inferência)',
      'Exceção',
      'O que significa no mercado',
      'Extra',
    ])
    expect(toPlainText(inSynthesis.cards[0].reasoning ?? [])).toBe('pressa')
    expect(view(lines).analysisCount).toBe(2)
  })

  it('turns the ordered list of "O que se vê" into findings', () => {
    const lines = [
      '## O que se vê',
      '1. **Fila cedo** Começa às seis. Confiança forte; dois cadernos. [parte 1](01-fila.md)',
    ]
    const [inPart] = segmentsOf(lines)
    const [inSynthesis] = segmentsOf(lines, true)

    expect(inPart).toMatchObject({ kind: 'findings', findings: [{ number: 1, confidence: null }] })
    if (inSynthesis.kind !== 'synthesis-findings') throw new Error('expected synthesis findings')
    const [finding] = inSynthesis.findings
    expect(toPlainText(finding.body)).toBe('Começa às seis.')
    expect(finding.confidence?.level).toBe('forte')
    expect(toPlainText(finding.confidence?.note ?? [])).toBe('dois cadernos.')
    expect(toPlainText(finding.confidence?.sources ?? [])).toBe('parte 1')
  })
})

describe('buildCoverage', () => {
  const part = parseResearchPart(
    [
      '# Parte',
      '',
      '## Preços',
      ...tally('brasil', 'fila'),
      '<!-- bloco: contagem | lado: exterior -->',
      '| Item | Contagem | Frase literal | Tradução | Fonte |',
      '|---|---|---|---|---|',
      '| lacuna | — | sem busca | — | — |',
      '',
      '## O que não dá para saber',
      '| Pergunta | O que se tentou | Por que ficou aberta |',
      '|---|---|---|',
      '| Quantos? | contar | sem caderno |',
      '| Quando? | olhar | fechado |',
    ].join('\n'),
  )

  it('counts the open questions and replaces their group in the part', () => {
    const coverage = buildCoverage([{ id: 'p01', name: 'Fila', part }], knownSlugs)

    expect(coverage.total).toBe(2)
    expect(coverage.openParts).toMatchObject([{ partId: 'p01', count: 2, segments: [{ kind: 'table' }] }])
    expect(buildPartView(part, { isSynthesis: false, knownSlugs }).groups.at(-1)).toEqual({
      kind: 'open-questions',
      count: 2,
    })
  })

  it('lists what was not collected in the tallies', () => {
    const [missing] = buildCoverage([{ id: 'p01', name: 'Fila', part }], knownSlugs).missing

    expect(missing).toMatchObject({ partName: 'Fila', sideLabel: 'Exterior' })
    expect(toPlainText(missing.text)).toBe('sem busca')
  })
})
