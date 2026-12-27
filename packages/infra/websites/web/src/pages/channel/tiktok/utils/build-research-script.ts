import type { TiktokRoundData } from '@/api/models/tiktok-round-data'
import { fillPromptTemplate } from '@/layout/utils/research/fill-prompt-template'
import { PAGES_SCRIPT_BLOCKS } from '@/pages/channel/tiktok/utils/pages-script-blocks'
import { PAGES_RESEARCH_SCRIPT_TEMPLATE, RESEARCH_SCRIPT_TEMPLATE } from '@/pages/channel/tiktok/utils/research-script-template'
import {
  SCRIPT_BLOCKS,
  SCRIPT_QUERY_COUNT,
  type ResearchScript,
  type ScriptBlock,
} from '@/pages/channel/tiktok/utils/script-blocks'

const RULES_TITLE = 'Regras para todas'
const SHEETS_TITLE = 'Folhas'
const LISTS_TITLE = 'LISTAS'

const PAGES_ITEM_COUNT = PAGES_SCRIPT_BLOCKS.reduce((sum, block) => sum + block.queries.length, 0)

export const FIRST_RESEARCH_SCRIPT: ResearchScript = {
  template: RESEARCH_SCRIPT_TEMPLATE,
  blocks: SCRIPT_BLOCKS,
  queryCount: SCRIPT_QUERY_COUNT,
  countLabel: `${SCRIPT_QUERY_COUNT} consultas`,
  toggleLabel: `Roteiro das ${SCRIPT_QUERY_COUNT} consultas`,
  queryLabel: 'consulta',
}

export const PAGES_RESEARCH_SCRIPT: ResearchScript = {
  template: PAGES_RESEARCH_SCRIPT_TEMPLATE,
  blocks: PAGES_SCRIPT_BLOCKS,
  queryCount: PAGES_ITEM_COUNT,
  countLabel: `${PAGES_ITEM_COUNT} itens`,
  toggleLabel: `Roteiro dos ${PAGES_ITEM_COUNT} itens`,
  queryLabel: 'item',
}

export function getResearchScript(data: Pick<TiktokRoundData, 'scriptVersion'>): ResearchScript {
  return data.scriptVersion === 2 ? PAGES_RESEARCH_SCRIPT : FIRST_RESEARCH_SCRIPT
}

export function buildResearchScript(script: ResearchScript = FIRST_RESEARCH_SCRIPT): string {
  return fillPromptTemplate({
    promptName: 'pesquisa do TikTok',
    template: script.template,
    values: Object.fromEntries(script.blocks.map((block) => [`CONSULTAS_${block.id}`, buildQueryTable(block)])),
  })
}

export function buildBlockScript(block: ScriptBlock, script: ResearchScript = FIRST_RESEARCH_SCRIPT): string {
  const sections = buildResearchScript(script).split(/^(?=## )/m)

  return [RULES_TITLE, `Bloco ${block.id}. `, SHEETS_TITLE]
    .map((title) => findSection(sections, title).trim())
    .join('\n\n')
}

export function buildBlockSheets(block: ScriptBlock, script: ResearchScript = FIRST_RESEARCH_SCRIPT): string {
  const sections = buildResearchScript(script).split(/^(?=## )/m)
  const [, sheetsText] = findSection(sections, SHEETS_TITLE).split(/^```.*$/m)
  const parts = sheetsText.trim().split('\n\n')

  return [LISTS_TITLE, ...block.sheets.map((sheet) => `${sheet} (`)]
    .map((title) => findSheet(parts, title))
    .join('\n\n')
}

function buildQueryTable({ queries, noteLabel }: ScriptBlock): string {
  const header = [`| Nº | País | Onde | Palavra | Se não vier nada | ${noteLabel} |`, '|---|---|---|---|---|---|']
  const rows = queries.map(
    ({ number, country, where, word, fallbackWord, note }) =>
      `| ${number} | ${country} | ${where} | ${word} | ${fallbackWord ?? '—'} | ${note} |`,
  )

  return [...header, ...rows].join('\n')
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
