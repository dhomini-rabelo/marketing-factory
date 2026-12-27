import { describe, expect, it } from 'vitest'
import {
  buildBlockScript,
  buildBlockSheets,
  buildResearchScript,
  FIRST_RESEARCH_SCRIPT,
  getResearchScript,
  PAGES_RESEARCH_SCRIPT,
} from '@/pages/channel/tiktok/utils/build-research-script'
import { getRoundScript } from '@/pages/channel/tiktok/utils/round-script'
import { SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/script-blocks'

const script = buildResearchScript()
const queries = SCRIPT_BLOCKS.flatMap((block) => block.queries.map((query) => ({ block, query })))

function listQueryNumbers(text: string): number[] {
  return [...text.matchAll(/^\| (\d+) \|/gm)].map((match) => Number(match[1]))
}

function numbersFrom(first: number, last: number): number[] {
  return Array.from({ length: last - first + 1 }, (_, index) => first + index)
}

describe('the research script copied by the user (T01)', () => {
  it('has 16, 7, 6 and 4 queries in the four blocks', () => {
    expect(SCRIPT_BLOCKS.map(({ id, queries: blockQueries }) => [id, blockQueries.length])).toEqual([
      ['A', 16],
      ['B', 7],
      ['C', 6],
      ['D', 4],
    ])
  })

  it('numbers the queries from 1 to 33, without repeating or skipping', () => {
    expect(listQueryNumbers(script)).toEqual(numbersFrom(1, 33))
    expect(queries.map(({ query }) => query.number)).toEqual(numbersFrom(1, 33))
  })

  it('leaves no marker behind', () => {
    expect(script).not.toContain('{{')
  })
})

describe('each of the 33 queries (T02)', () => {
  it.each(queries)('query $query.number says what to open, country, word and what to write down', ({ block, query }) => {
    expect(block.open).not.toBe('')
    expect(query.country).not.toBe('')
    expect(query.where).not.toBe('')
    expect(query.word).not.toBe('')
    expect(query.note).toMatch(/folha|FICHA/)
    expect(script).toContain(
      `| ${query.number} | ${query.country} | ${query.where} | ${query.word} | ${query.fallbackWord ?? '—'} | ${query.note} |`,
    )
  })

  it.each([
    '| 1 | Brasil | Creator search | reunião | produtividade | folha CONSULTA; escolha 4 criadores |',
    '| 13 | Estados Unidos | Creator search | perfil 1 escolhido nas buscas do exterior | — | folha CRIADOR e FICHA COMPLETA de um vídeo |',
    '| 17 | Alemanha | anunciante | tl;dv | tldv | folha CONSULTA e até 3 anúncios na FICHA CURTA |',
    '| 29 | Estados Unidos | Hashtags | áreas de negócios e de tecnologia | — | folha CONSULTA e até 5 hashtags na folha HASHTAGS |',
    '| 33 | Brasil | Creator Search Insights | transcrever áudio | — | folha CONSULTA e folha TEMAS |',
  ])('writes the line %s', (line) => {
    expect(script).toContain(line)
  })

  it('searches the commercial library only in Germany', () => {
    expect(SCRIPT_BLOCKS[1].queries.map((query) => query.country)).toEqual(Array(7).fill('Alemanha'))
    expect(script).not.toContain('Europa (todos os países)')
  })

  it('keeps the second word for searches that bring few creators', () => {
    expect(script).toContain('Nas consultas 1 a 4, tente também a segunda palavra.')
  })

  it('lets a query be marked as not seen, with the reason', () => {
    expect(script).toContain('não consegui ver')
    expect(script).toContain('Motivo')
  })

  it.each(SCRIPT_BLOCKS)('copies block $id with the rules, the sheets and only its queries', (block) => {
    const blockScript = buildBlockScript(block)

    expect(blockScript).toContain('## Regras para todas')
    expect(blockScript).toContain(`## Bloco ${block.id}. ${block.title}`)
    expect(blockScript).toContain('## Folhas')
    expect(blockScript.match(/^## /gm)).toHaveLength(3)
    expect(listQueryNumbers(blockScript)).toEqual(block.queries.map((query) => query.number))
  })

  it.each(SCRIPT_BLOCKS)('shows the model of block $id with the lists and only its sheets', (block) => {
    const sheets = buildBlockSheets(block)

    expect(sheets.startsWith('LISTAS (')).toBe(true)
    expect([...sheets.matchAll(/^(?:===|---) (.+?) \(/gm)].map((match) => match[1])).toEqual(block.sheets)
    expect(sheets).not.toContain('```')
  })

  it('names the title or the sheet that is missing', () => {
    expect(() => buildBlockScript({ ...SCRIPT_BLOCKS[0], id: 'E' as 'A' })).toThrow('falta o título "Bloco E."')
    expect(() => buildBlockSheets({ ...SCRIPT_BLOCKS[0], sheets: ['ROTEIRO'] })).toThrow('falta a folha "ROTEIRO"')
  })
})

describe('the sheets the user fills in (T03)', () => {
  const linesOfList = (name: string) => script.split('\n').find((line) => line.startsWith(`${name}: `))

  it('says that 0 means "cannot tell" for the lists', () => {
    expect(script).toContain('LISTAS (0 = não dá para saber | 9 = outro, escreva)')
    expect(script).toContain('**0 é "não dá para saber"')
  })

  it('has fixed options for format, tone and who speaks', () => {
    expect(linesOfList('Formato')).toMatch(
      /^Formato: 1 demonstração .+ 2 UGC .+ 3 pessoa falando .+ 4 encenação .+ 5 tutorial .+ 6 carrossel .+ 7 imagem /,
    )
    expect(linesOfList('Tom')).toBe('Tom: 1 informal | 2 neutro | 3 formal')
    expect(linesOfList('Quem fala')).toBe('Quem fala: 1 criador | 2 pessoa da empresa | 3 ator | 4 só a tela')
  })

  it.each(['demonstração', 'UGC', 'pessoa falando', 'encenação', 'tutorial'])('explains the type %s', (type) => {
    expect(linesOfList('Formato')).toMatch(new RegExp(`\\d ${type} \\([^)]+\\)`))
  })

  it('has no list for theme, pain or promise', () => {
    expect(script).toContain('Tema, dor e promessa não são com você')
    expect(script).not.toMatch(/^(Tema|Dor|Promessa): \d/m)
  })
})

const pagesBlocks = PAGES_RESEARCH_SCRIPT.blocks
const pagesScript = buildResearchScript(PAGES_RESEARCH_SCRIPT)
const pagesQueries = pagesBlocks.flatMap((block) => block.queries.map((query) => ({ block, query })))
const itemsBetween = (first: number, last: number) =>
  pagesQueries.map(({ query }) => query).filter((query) => query.number >= first && query.number <= last)

describe('the script of 51 items', () => {
  it('has 6, 12, 6, 12, 8, 2, 4 and 1 items in the eight blocks', () => {
    expect(pagesBlocks.map(({ id, queries: blockQueries }) => [id, blockQueries.length])).toEqual([
      ['A', 6],
      ['B', 12],
      ['C', 6],
      ['D', 12],
      ['E', 8],
      ['F', 2],
      ['G', 4],
      ['H', 1],
    ])
  })

  it('numbers the items from 1 to 51, without repeating or skipping', () => {
    expect(listQueryNumbers(pagesScript)).toEqual(numbersFrom(1, 51))
    expect(pagesQueries.map(({ query }) => query.number)).toEqual(numbersFrom(1, 51))
    expect(pagesScript).not.toContain('{{')
  })

  it('has the same blocks and numbers the round reads', () => {
    const blocks = pagesBlocks.map(({ title, queries: blockQueries }) => ({
      title,
      first: blockQueries[0]!.number,
      last: blockQueries.at(-1)!.number,
    }))

    expect(blocks).toEqual(getRoundScript({ scriptVersion: 2 }).blocks)
  })

  it.each(pagesQueries)('item $query.number says what to open, the word and what to save or write down', ({ block, query }) => {
    expect(block.open).not.toBe('')
    expect(query.where).not.toBe('')
    expect(query.word).not.toBe('')
    expect(query.note).not.toBe('')
    expect(pagesScript).toContain(
      `| ${query.number} | ${query.country} | ${query.where} | ${query.word} | ${query.fallbackWord ?? '—'} | ${query.note} |`,
    )
  })

  it('names one file per saved page, with the number of the item', () => {
    const names = itemsBetween(1, 44).map((query) => query.note.match(/item-\d{2}-[a-z-]+\.html/)?.[0] ?? '')

    expect(names.map((name) => Number(name.slice(5, 7)))).toEqual(numbersFrom(1, 44))
    expect(new Set(names).size).toBe(44)
  })

  it('encodes the searches in the address', () => {
    expect(itemsBetween(8, 8)[0]!.where).toBe('https://www.tiktok.com/search/video?q=tldv%20reuni%C3%A3o')
  })

  it('searches the category for the six terms', () => {
    expect(itemsBetween(19, 24).map((query) => query.word)).toEqual([
      'ata de reunião',
      'resumir reunião com IA',
      'transcrever reunião',
      'anotar reunião automaticamente',
      'AI meeting notes',
      'meeting transcription',
    ])
  })

  it('says what to save in the page blocks and what to write down in the others', () => {
    expect(pagesBlocks.map((block) => block.noteLabel)).toEqual([
      ...Array(5).fill('O que salvar'),
      ...Array(3).fill('O que anotar'),
    ])
    expect(SCRIPT_BLOCKS.map((block) => block.noteLabel)).toEqual(Array(4).fill('O que anotar'))
  })

  it('says the two stages and that items 1 to 24 are already enough', () => {
    expect(pagesScript).toContain('**Primeira etapa:** itens 1 a 24.')
    expect(pagesScript).toContain('**Segunda etapa:** itens 25 a 51')
    expect(pagesScript).toContain('entregue só os que terminou')
  })

  it('tells the user to say that the second stage completes the round', () => {
    expect(pagesScript).toContain('Na segunda etapa, diga ao Claude que está completando a rodada.')
  })

  it.each([...itemsBetween(1, 6), ...itemsBetween(37, 44)])(
    'item $number says how to check 90 days without a date in the profile grid',
    ({ note }) => {
      expect(note).toContain('abra-o em outra aba para ver a data')
      expect(note).toContain('até o fim do perfil')
      expect(note).not.toContain('passar de 90 dias')
    },
  )

  it('lets an item be marked as not seen, with the reason, and go on', () => {
    expect(pagesScript).toContain('escreva "não consegui ver" e o motivo, e siga para o próximo')
  })

  it('has the fixed lists with "cannot tell" for ads and videos seen inside', () => {
    expect(pagesScript).toContain('LISTAS (0 = não dá para saber | 9 = outro, escreva)')
    expect(pagesScript).toContain('--- FICHA CURTA (item 51) ---')
    expect(pagesScript).toContain('--- VÍDEO POR DENTRO (itens 25 a 36) ---')
  })

  it.each(pagesBlocks)('copies block $id with the rules, the sheets and only its items', (block) => {
    const blockScript = buildBlockScript(block, PAGES_RESEARCH_SCRIPT)

    expect(blockScript).toContain('## Regras para todas')
    expect(blockScript).toContain(`## Bloco ${block.id}. ${block.title}`)
    expect(blockScript).toContain('## Folhas')
    expect(blockScript.match(/^## /gm)).toHaveLength(3)
    expect(listQueryNumbers(blockScript)).toEqual(block.queries.map((query) => query.number))
    expect(blockScript).toContain(`| ${block.noteLabel} |`)
  })

  it.each(pagesBlocks)('shows the model of block $id with the lists and only its sheets', (block) => {
    const sheets = buildBlockSheets(block, PAGES_RESEARCH_SCRIPT)

    expect(sheets.startsWith('LISTAS (')).toBe(true)
    expect([...sheets.matchAll(/^(?:===|---) (.+?) \(/gm)].map((match) => match[1])).toEqual(block.sheets)
    expect(sheets).not.toContain('```')
  })
})

describe('the script chosen by the version of the round', () => {
  it('keeps the script of 33 queries for a round without version', () => {
    expect(getResearchScript({})).toBe(FIRST_RESEARCH_SCRIPT)
    expect(buildResearchScript(getResearchScript({}))).toBe(script)
  })

  it('names the queries of the old script and the items of the new one', () => {
    expect(getResearchScript({})).toMatchObject({
      queryCount: 33,
      countLabel: '33 consultas',
      toggleLabel: 'Roteiro das 33 consultas',
      queryLabel: 'consulta',
    })
    expect(getResearchScript({ scriptVersion: 2 })).toMatchObject({
      queryCount: 51,
      countLabel: '51 itens',
      toggleLabel: 'Roteiro dos 51 itens',
      queryLabel: 'item',
    })
  })
})
