import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { checkBackup } from './check-backup'

const SCHEMA = 'CREATE TABLE probe (x)'
const DECLARE_NOT_NULL = `PRAGMA writable_schema = ON;
  UPDATE sqlite_schema SET sql = 'CREATE TABLE probe (x NOT NULL)' WHERE name = 'probe'`

describe('checkBackup', () => {
  let directory: string
  let sourcePath: string
  let backupPath: string

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'check-backup-'))
    sourcePath = join(directory, 'source.sqlite')
    backupPath = join(directory, 'backup.sqlite')
    create(sourcePath, `${SCHEMA}; INSERT INTO probe VALUES (1), (2)`)
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function create(path: string, sql: string) {
    const database = new DatabaseSync(path)

    database.exec(sql)
    database.close()
  }

  it('accepts a backup with the same rows in every table', () => {
    create(backupPath, `${SCHEMA}; INSERT INTO probe VALUES (1), (2)`)

    expect(() => checkBackup(sourcePath, backupPath)).not.toThrow()
  })

  it.each([
    ['that lost a row', `${SCHEMA}; INSERT INTO probe VALUES (1)`],
    ['without one of the tables', 'CREATE TABLE other (x)'],
    [
      'that fails the integrity check',
      `${SCHEMA}; INSERT INTO probe VALUES (1), (NULL); ${DECLARE_NOT_NULL}`,
    ],
  ])('refuses a backup %s', (_, sql) => {
    create(backupPath, sql)

    expect(() => checkBackup(sourcePath, backupPath)).toThrow('O backup não confere')
  })
})
