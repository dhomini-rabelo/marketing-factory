const SEPARATOR_PATTERN = /^\s*\|[\s:|-]+\|\s*$/
const EDGE_PIPES_PATTERN = /^\||(?<!\\)\|$/g
const CELL_DIVIDER_PATTERN = /(?<!\\)\|/

export type ParsedTable = {
  head: string[]
  rows: string[][]
  nextLineIndex: number
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(EDGE_PIPES_PATTERN, '')
    .split(CELL_DIVIDER_PATTERN)
    .map((cell) => cell.trim())
}

export function parseResearchTable(lines: string[], headLineIndex: number): ParsedTable {
  const hasSeparator = SEPARATOR_PATTERN.test(lines[headLineIndex + 1] ?? '')
  const rows: string[][] = []
  let lineIndex = headLineIndex + (hasSeparator ? 2 : 1)

  while (lines[lineIndex]?.trimStart().startsWith('|')) {
    rows.push(splitTableRow(lines[lineIndex]))
    lineIndex += 1
  }

  return { head: splitTableRow(lines[headLineIndex]), rows, nextLineIndex: lineIndex }
}
