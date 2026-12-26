export const CALENDAR_GENERATED_STATUS = 'gerado'
export const CALENDAR_NOT_GENERATED_STATUS = 'não gerado'

const STATUS_COLUMN = 'status'
const DATE_COLUMN = 'data'
const TITLE_COLUMN = 'título'
const NOT_FOUND_INDEX = -1

interface PostStatusChange {
  date: string
  title: string
  generated: boolean
}

function splitRow(line: string): string[] {
  const trimmed = line.trim()
  const withoutEdges = trimmed.slice(1, trimmed.endsWith('|') ? -1 : undefined)

  return withoutEdges.split('|').map((cell) => cell.trim())
}

function joinRow(cells: string[]): string {
  return `| ${cells.join(' | ')} |`
}

function isTableLine(line: string): boolean {
  return line.trim().startsWith('|')
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((cell) => /^:?-+:?$/.test(cell))
}

function findHeaderIndex(lines: string[]): number {
  return lines.findIndex((line) => {
    if (!isTableLine(line)) return false

    const cells = splitRow(line).map((cell) => cell.toLowerCase())

    return cells.includes(DATE_COLUMN) && cells.includes(TITLE_COLUMN)
  })
}

function readTableEnd(lines: string[], headerIndex: number): number {
  const firstOutside = lines.findIndex((line, index) => index > headerIndex && !isTableLine(line))

  return firstOutside === NOT_FOUND_INDEX ? lines.length : firstOutside
}

function statusLabel(generated: boolean): string {
  return generated ? CALENDAR_GENERATED_STATUS : CALENDAR_NOT_GENERATED_STATUS
}

export function setCalendarPostStatus(body: string, change: PostStatusChange): string | null {
  const lines = body.split(/\r?\n/)
  const headerIndex = findHeaderIndex(lines)

  if (headerIndex === NOT_FOUND_INDEX) return null

  const headerCells = splitRow(lines[headerIndex])
  const lowerHeader = headerCells.map((cell) => cell.toLowerCase())
  const dateIndex = lowerHeader.indexOf(DATE_COLUMN)
  const titleIndex = lowerHeader.indexOf(TITLE_COLUMN)
  const hasStatusColumn = lowerHeader.includes(STATUS_COLUMN)
  const statusIndex = hasStatusColumn ? lowerHeader.indexOf(STATUS_COLUMN) : headerCells.length
  const tableEnd = readTableEnd(lines, headerIndex)
  let matched = false

  const rewritten = lines.map((line, index) => {
    if (index < headerIndex || index >= tableEnd) return line
    if (index === headerIndex) return hasStatusColumn ? line : joinRow([...headerCells, STATUS_COLUMN])

    const cells = splitRow(line)

    if (isSeparatorRow(cells)) return hasStatusColumn ? line : joinRow([...cells, '---'])

    const row = [...cells]

    if (!hasStatusColumn) row[statusIndex] = CALENDAR_NOT_GENERATED_STATUS

    if (row[dateIndex] === change.date && row[titleIndex] === change.title) {
      matched = true
      row[statusIndex] = statusLabel(change.generated)
    }

    return joinRow(row)
  })

  return matched ? rewritten.join('\n') : null
}

export function hasCalendarPost(body: string, post: { date: string; title: string }): boolean {
  const lines = body.split(/\r?\n/)
  const headerIndex = findHeaderIndex(lines)

  if (headerIndex === NOT_FOUND_INDEX) return false

  const lowerHeader = splitRow(lines[headerIndex]).map((cell) => cell.toLowerCase())
  const dateIndex = lowerHeader.indexOf(DATE_COLUMN)
  const titleIndex = lowerHeader.indexOf(TITLE_COLUMN)
  const tableEnd = readTableEnd(lines, headerIndex)

  return lines.slice(headerIndex + 1, tableEnd).some((line) => {
    const cells = splitRow(line)

    return cells[dateIndex] === post.date && cells[titleIndex] === post.title
  })
}
