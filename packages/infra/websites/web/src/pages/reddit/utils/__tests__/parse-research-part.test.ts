import { describe, expect, it } from 'vitest'

import { parseResearchPart } from '@/pages/reddit/utils/parse-research-part'

function readBlocks(...lines: string[]) {
  return parseResearchPart(['# Parte', '', ...lines].join('\n')).groups.flatMap((group) => group.blocks)
}

describe('parseResearchPart', () => {
  it('reads the title, the lead and the groups', () => {
    const part = parseResearchPart('# Padarias de bairro\n\n> Quem compra pão\n\nTexto.\n\n## O que se vê\n')

    expect(part.title).toBe('Padarias de bairro')
    expect(part.lead).toBe('Quem compra pão')
    expect(part.groups.map((group) => group.title)).toEqual([null, 'O que se vê'])
  })

  it('joins the wrapped lines of a paragraph', () => {
    expect(readBlocks('O forno abre', 'antes do sol.')).toEqual([{ kind: 'paragraph', text: 'O forno abre antes do sol.' }])
  })

  it('reads a quote', () => {
    expect(readBlocks('Antes.', '> linha um', '> linha dois')[1]).toEqual({ kind: 'quote', text: 'linha um linha dois' })
  })

  it('reads a warning block', () => {
    expect(readBlocks('<!-- bloco: aviso -->', '> Amostra pequena.')).toEqual([
      { kind: 'warning', text: 'Amostra pequena.' },
    ])
  })

  it('reads ordered and unordered lists with continuation lines', () => {
    expect(readBlocks('1. farinha', '   integral', '', '2. sal', '', '- água')).toEqual([
      { kind: 'list', ordered: true, items: ['farinha integral', 'sal', 'água'] },
    ])
  })

  it('reads a plain table and keeps escaped pipes inside a cell', () => {
    expect(readBlocks('<!-- bloco: tabela -->', '| Pão | Nota |', '|---|---|', '| broa | a \\| b |')).toEqual([
      { kind: 'table', head: ['Pão', 'Nota'], rows: [['broa', 'a \\| b']], visibleColumns: null },
    ])
  })

  it('reads how many columns a record table shows', () => {
    const [block] = readBlocks('<!-- bloco: ficha | visiveis: 1 -->', '| Loja | Preço |', '|---|---|', '| Farol | 9 |')

    expect(block).toMatchObject({ kind: 'table', visibleColumns: 1 })
  })

  it('reads a tally table with its side', () => {
    const [block] = readBlocks(
      '<!-- bloco: contagem | lado: brasil -->',
      '| Item | Contagem | Frase literal | Tradução | Fonte |',
      '|---|---|---|---|---|',
      '| fila | 2 de 9 | demora | — | caderno |',
    )

    expect(block).toEqual({ kind: 'tally', side: 'brasil', rows: [['fila', '2 de 9', 'demora', '—', 'caderno']] })
  })

  it('reads an analysis with fields and bullet items', () => {
    const [block] = readBlocks('### Fila cedo', '', '**Tamanho:** 3 de 9', '**Evidência:**', '- um', '  mais', '- dois')

    expect(block).toEqual({
      kind: 'analysis',
      title: 'Fila cedo',
      fields: [
        { label: 'Tamanho', text: '3 de 9', items: [] },
        { label: 'Evidência', text: '', items: ['um mais', 'dois'] },
      ],
    })
  })

  it('falls back to a simple table when a tally has other columns', () => {
    const [block] = readBlocks('<!-- bloco: contagem | lado: unico -->', '| Item | Qtde |', '|---|---|', '| fila | 2 | sobra |')

    expect(block).toEqual({ kind: 'table', head: ['Item', 'Qtde', ''], rows: [['fila', '2', 'sobra']], visibleColumns: null })
  })

  it('keeps the text of content outside the contract without throwing', () => {
    const blocks = readBlocks(
      '<!-- bloco: desconhecido -->',
      '#### Subtítulo',
      '### Sem campos',
      'Solto.',
      '```',
      'comando',
      '```',
      '| só cabeçalho |',
      '<!-- aberto',
    )

    expect(blocks).toEqual([
      { kind: 'paragraph', text: 'Subtítulo' },
      { kind: 'paragraph', text: 'Sem campos' },
      { kind: 'paragraph', text: 'Solto.' },
      { kind: 'paragraph', text: 'comando' },
      { kind: 'table', head: ['só cabeçalho'], rows: [], visibleColumns: null },
      { kind: 'paragraph', text: '<!-- aberto' },
    ])
  })

  it('reads a body without a title line', () => {
    expect(parseResearchPart('Só texto.').groups[0].blocks).toEqual([{ kind: 'paragraph', text: 'Só texto.' }])
  })
})
