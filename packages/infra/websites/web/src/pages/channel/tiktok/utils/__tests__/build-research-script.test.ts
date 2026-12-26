import { describe, expect, it } from 'vitest'
import { buildBlockScript, buildBlockSheets, buildResearchScript } from '@/pages/channel/tiktok/utils/build-research-script'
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
