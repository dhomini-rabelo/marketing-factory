export type SheetValue = string | number | boolean

export type SheetRow = Map<string, SheetValue>

export type Sheet = { columns: string[]; rows: SheetRow[] }
