import { ImportRefusal } from './import-refusal'
import type { Sheet } from './sheet'

const BYTE_ORDER_MARK = /^\uFEFF/
const FIRST_BODY_LINE = 2

export function readTableSheet(content: string, position: string): Sheet {
  const lines = content.replace(BYTE_ORDER_MARK, '').split(/\r?\n/)

  if (lines.at(-1) === '') {
    lines.pop()
  }

  const [header = '', ...body] = lines
  const columns = header.split('\t')

  const unnamed = columns.findIndex((column) => column.trim() === '')

  if (unnamed >= 0) {
    throw new ImportRefusal(`${position}: coluna ${unnamed + 1} sem nome no cabeçalho`)
  }

  if (new Set(columns).size !== columns.length) {
    throw new ImportRefusal(`${position}: coluna repetida no cabeçalho`)
  }

  const rows = body.map((line, index) => {
    const cells = line.split('\t')

    const rowPosition = `${position}, linha ${index + FIRST_BODY_LINE}`

    if (cells.length > columns.length && cells.some((cell) => cell.trim() !== '')) {
      throw new ImportRefusal(`${rowPosition}: colunas a mais que o cabeçalho`)
    }

    if (cells.length < columns.length && cells.some((cell) => cell.trim() !== '')) {
      throw new ImportRefusal(`${rowPosition}: colunas a menos que o cabeçalho`)
    }

    const filled = columns.map((column, cell) => [column, cells[cell] ?? ''] as const)

    return new Map(filled.filter(([, value]) => value.trim() !== ''))
  })

  return { columns, rows }
}
