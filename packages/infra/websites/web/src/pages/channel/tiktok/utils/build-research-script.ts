import { fillPromptTemplate } from '@/layout/utils/research/fill-prompt-template'
import { RESEARCH_SCRIPT_TEMPLATE } from '@/pages/channel/tiktok/utils/research-script-template'
import { SCRIPT_BLOCKS, type ScriptBlock, type ScriptQuery } from '@/pages/channel/tiktok/utils/script-blocks'

const RULES_TITLE = 'Regras para todas'
const SHEETS_TITLE = 'Folhas'
const LISTS_TITLE = 'LISTAS'

const TABLE_HEADER = [
  '| Nº | País | Onde | Palavra | Se não vier nada | O que anotar |',
  '|---|---|---|---|---|---|',
]

export function buildResearchScript(): string {
  return fillPromptTemplate({
    promptName: 'pesquisa do TikTok',
    template: RESEARCH_SCRIPT_TEMPLATE,
    values: Object.fromEntries(SCRIPT_BLOCKS.map((block) => [`CONSULTAS_${block.id}`, buildQueryTable(block.queries)])),
  })
}

export function buildBlockScript(block: ScriptBlock): string {
  const sections = buildResearchScript().split(/^(?=## )/m)

  return [RULES_TITLE, `Bloco ${block.id}. `, SHEETS_TITLE]
    .map((title) => findSection(sections, title).trim())
    .join('\n\n')
}

export function buildBlockSheets(block: ScriptBlock): string {
  const sections = buildResearchScript().split(/^(?=## )/m)
  const [, sheetsText] = findSection(sections, SHEETS_TITLE).split(/^```.*$/m)
  const parts = sheetsText.trim().split('\n\n')

  return [LISTS_TITLE, ...block.sheets.map((sheet) => `${sheet} (`)]
    .map((title) => findSheet(parts, title))
    .join('\n\n')
}

function buildQueryTable(queries: ScriptQuery[]): string {
  const rows = queries.map(
    ({ number, country, where, word, fallbackWord, note }) =>
      `| ${number} | ${country} | ${where} | ${word} | ${fallbackWord ?? '—'} | ${note} |`,
  )

  return [...TABLE_HEADER, ...rows].join('\n')
}

function findSection(sections: string[], title: string): string {
  const section = sections.find((candidate) => candidate.startsWith(`## ${title}`))

  if (!section) {
    throw new Error(`O roteiro da pesquisa do TikTok mudou: falta o título "${title.trim()}".`)
  }

  return section
}

function findSheet(parts: string[], title: string): string {
  const sheet = parts.find((part) => part.replace(/^(===|---) /, '').startsWith(title))

  if (!sheet) {
    throw new Error(`O roteiro da pesquisa do TikTok mudou: falta a folha "${title.replace(' (', '')}".`)
  }

  return sheet
}
