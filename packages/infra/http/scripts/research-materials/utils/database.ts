import type { openDatabase } from '@infra/db'

export type Database = ReturnType<typeof openDatabase>
