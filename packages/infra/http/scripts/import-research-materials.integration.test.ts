import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { promisify } from 'node:util'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { openDatabase } from '@infra/db'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import { createTestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { createResearchSource, type FixtureMaterial } from './fixtures/youtube-research-source'
import { buildResearchDocument } from './youtube-research/build-research-document'
import { EXAMPLE_COLLECTION_DIRECTORY } from './youtube-research/curated-data'

const run = promisify(execFile)
const PACKAGE_ROOT = join(__dirname, '..')
const TSX_BIN = join(PACKAGE_ROOT, 'node_modules', '.bin', 'tsx')

const CLASSIFIED_VIDEO = 'classified1'
const LISTED_VIDEO = 'listed00001'
const STORED_VIDEO = 'stored00001'
const KEPT_TEXT = 'o forno novo assa por igual'
const NAMED_TEXT = '@alguem olha isso'
const CURATED_TEXT = 'o padeiro daquela esquina'
const FIXTURE_SECRETS = [
  CLASSIFIED_VIDEO,
  LISTED_VIDEO,
  KEPT_TEXT,
  NAMED_TEXT,
  CURATED_TEXT,
  'Receita inventada',
  'UC-invented',
]

const comment = (position: number, text: string) => ({
  video_id: LISTED_VIDEO,
  'n': position,
  texto: text,
  likes: 1,
  eh_resposta: 0,
})

const transcript = {
  video_id: LISTED_VIDEO,
  status: 'ok',
  idioma: 'pt',
  origem: 'auto',
  segmentos: JSON.stringify([[0, 'Bom dia']]),
}

function makeMaterial(overrides: FixtureMaterial = {}): FixtureMaterial {
  return {
    videos_do_canal: [
      { canal_id: 'UC-invented', video_id: LISTED_VIDEO, titulo: 'Receita inventada' },
      { canal_id: 'UC-invented', video_id: STORED_VIDEO, titulo: 'Receita guardada' },
    ],
    canais: [{ chave: '@inventado', canal_id: 'UC-invented', nome: 'Canal inventado' }],
    buscas: [{ id: 2, termo: 'assar pão', idioma: 'pt', n_resultados: 1, em: '2030-05-10 09:00:00' }],
    resultados_busca: [{ busca_id: 2, posicao: 1, tipo: 'video', video_id: LISTED_VIDEO }],
    transcricoes: [transcript],
    comentarios: [comment(1, KEPT_TEXT), comment(2, NAMED_TEXT), comment(3, CURATED_TEXT)],
    ...overrides,
  }
}

type Row = Record<string, string | number>

function query(path: string, sql: string) {
  const database = new DatabaseSync(path)
  const rows = database.prepare(sql).all() as Row[]

  database.close()

  return rows
}

function execute(path: string, sql: string) {
  const database = new DatabaseSync(path)

  database.exec(sql)
  database.close()
}

function countByTable(path: string) {
  const tables = query(path, "SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name")

  return Object.fromEntries(
    tables.map(({ name }) => [name, query(path, `SELECT COUNT(*) AS total FROM ${name}`)[0].total]),
  )
}

function hashOf(path: string) {
  return createHash('sha256').update(readFileSync(path)).digest('hex')
}

describe('import-research-materials script', { timeout: 30_000 }, () => {
  let seedDirectory: string
  let projectId: string
  let directory: string
  let databasePath: string
  let backupPath: string
  let manifestPath: string

  beforeAll(async () => {
    const app = await createTestApp()
    seedDirectory = mkdtempSync(join(tmpdir(), 'import-materials-seed-'))
    const sourcePath = join(seedDirectory, 'research.sqlite')
    createResearchSource(sourcePath, [
      { videoId: CLASSIFIED_VIDEO, position: 1, text: 'Quanto custa?', likes: 1 },
    ])
    const project = await sendJson<ProjectHttp>({
      baseUrl: app.baseUrl,
      method: 'POST',
      path: '/projects',
      body: { name: 'Demo', platform: 'web', phase: 'no_customers', description: 'Projeto de demonstração' },
    })
    projectId = project.body.id
    const document = buildResearchDocument(sourcePath, EXAMPLE_COLLECTION_DIRECTORY)
    const saved = await sendJson({
      baseUrl: app.baseUrl,
      method: 'PUT',
      path: `/projects/${projectId}/youtube-research`,
      body: { ...document, videos: [...document.videos, { ...document.videos[0], id: STORED_VIDEO }] },
    })
    expect(saved.status).toBeLessThan(300)
    app.database.prepare('VACUUM INTO ?').run(join(seedDirectory, 'database.sqlite'))
    await app.dispose()
  })

  afterAll(() => {
    rmSync(seedDirectory, { recursive: true, force: true })
  })

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'import-materials-'))
    databasePath = join(directory, 'database.sqlite')
    backupPath = join(directory, 'backup.sqlite')
    manifestPath = join(directory, 'manifest.json')
    copyFileSync(join(seedDirectory, 'database.sqlite'), databasePath)
    openDatabase(databasePath).close()
    writeOrigins()
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function writeOrigins(
    material = makeMaterial(),
    youtube: Record<string, string> = {
      collection: 'collection.sqlite',
      commentsWithoutQuote: 'curated.json',
    },
  ) {
    const collectionPath = join(directory, 'collection.sqlite')
    rmSync(collectionPath, { force: true })
    createResearchSource(
      collectionPath,
      [{ videoId: CLASSIFIED_VIDEO, position: 1, text: 'Quanto custa?', likes: 1 }],
      undefined,
      material,
    )
    writeFileSync(join(directory, 'curated.json'), JSON.stringify([{ videoId: LISTED_VIDEO, 'n': 3 }]))
    writeFileSync(manifestPath, JSON.stringify({ youtube }))
  }

  function importMaterials(...flags: string[]) {
    return runScript([databasePath, projectId, manifestPath, ...flags])
  }

  async function runScript(scriptArguments: string[]) {
    const args = ['scripts/import-research-materials.ts', ...scriptArguments]

    try {
      const { stdout, stderr } = await run(TSX_BIN, args, { cwd: PACKAGE_ROOT })

      return { failed: false, output: stdout + stderr }
    } catch (error) {
      const { stdout, stderr } = error as { stdout: string; stderr: string }

      return { failed: true, output: stdout + stderr }
    }
  }

  function write() {
    return importMaterials('--gravar', '--backup', backupPath)
  }

  function materials() {
    return query(databasePath, 'SELECT * FROM research_materials ORDER BY kind, item_key')
  }

  function expectNoSecrets(output: string) {
    for (const secret of FIXTURE_SECRETS) {
      expect(output).not.toContain(secret)
    }
  }

  it('rehearses on a copy and leaves the database as it was', async () => {
    const hash = hashOf(databasePath)
    const tables = countByTable(databasePath)

    const { failed, output } = await importMaterials()

    expect(failed).toBe(false)
    expect(output).toContain('Ensaio')
    expect(output).toContain('youtube/transcript: 1 novos, 0 já estavam')
    expect(output).toContain('youtube/comments: 1 novos, 0 já estavam')
    expect(output).toContain('youtube: 2 retidos')
    expectNoSecrets(output)
    expect(hashOf(databasePath)).toBe(hash)
    expect(countByTable(databasePath)).toEqual(tables)
  })

  it('does not create in the database a table it does not have, when rehearsing', async () => {
    execute(databasePath, 'DROP TABLE research_materials')
    const hash = hashOf(databasePath)
    const tables = countByTable(databasePath)

    const { failed, output } = await importMaterials()

    expect(failed).toBe(false)
    expect(output).toContain('Ensaio')
    expect(hashOf(databasePath)).toBe(hash)
    expect(countByTable(databasePath)).toEqual(tables)
    expect(tables).not.toHaveProperty('research_materials')

    const written = await write()

    expect(written.failed).toBe(false)
    expect(countByTable(databasePath)).toEqual({ ...tables, research_materials: materials().length })
  })

  it('keeps in the backup the rows that another open connection still holds only in the WAL', async () => {
    const connection = new DatabaseSync(databasePath)

    try {
      connection.exec(
        `PRAGMA journal_mode = WAL;
         PRAGMA wal_autocheckpoint = 0;
         CREATE TABLE probe (mark);
         INSERT INTO probe VALUES (1)`,
      )
      const mainFileOnly = join(directory, 'main-file-only.sqlite')
      copyFileSync(databasePath, mainFileOnly)
      expect(countByTable(mainFileOnly)).not.toHaveProperty('probe')

      const { failed } = await write()

      expect(failed).toBe(false)
      expect(query(backupPath, 'SELECT mark FROM probe')).toEqual([{ mark: 1 }])
      expect(query(databasePath, 'SELECT mark FROM probe')).toEqual([{ mark: 1 }])
    } finally {
      connection.close()
    }
  })

  it('refuses a backup that fails the integrity check, before writing', async () => {
    execute(
      databasePath,
      `CREATE TABLE probe (x);
       INSERT INTO probe VALUES (NULL);
       PRAGMA writable_schema = ON;
       UPDATE sqlite_schema SET sql = 'CREATE TABLE probe (x NOT NULL)' WHERE name = 'probe'`,
    )

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('O backup não confere')
    expect(output).toContain('nada foi gravado')
    expect(materials()).toEqual([])
  })

  it('writes after a backup, adds nothing the second time and keeps the other tables', async () => {
    const tables = countByTable(databasePath)

    const first = await write()

    const rows = materials()
    expect(first.failed).toBe(false)
    expectNoSecrets(first.output)
    expect(rows.length).toBeGreaterThan(0)
    expect(first.output).toContain(`Total: ${rows.length} novos, 0 já estavam`)
    expect(countByTable(databasePath)).toEqual({ ...tables, research_materials: rows.length })
    expect(countByTable(backupPath)).toEqual(tables)

    backupPath = join(directory, 'second-backup.sqlite')
    const second = await write()

    expect(second.output).toContain(`Total: 0 novos, ${rows.length} já estavam`)
    expect(materials()).toEqual(rows)
  })

  it('compares the videos with the document saved in the database', async () => {
    await write()

    const videos = materials()
      .filter((row) => row.kind === 'video')
      .map((row) => row.item_key)

    expect(videos).toContain(LISTED_VIDEO)
    expect(videos).not.toContain(STORED_VIDEO)
  })

  it('undoes the whole import when a saved item has another content', async () => {
    await write()
    const transcriptId = materials().find((row) => row.kind === 'transcript')?.id as string
    query(databasePath, `UPDATE research_materials SET title = 'Outro' WHERE id = '${transcriptId}'`)
    query(databasePath, "DELETE FROM research_materials WHERE kind = 'comments'")
    const rows = materials()
    backupPath = join(directory, 'second-backup.sqlite')

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain(`youtube/transcript/${transcriptId}`)
    expect(output).toContain('desfeita')
    expectNoSecrets(output)
    expect(materials()).toEqual(rows)
  })

  it('undoes everything when the final check fails', async () => {
    execute(
      databasePath,
      `CREATE TABLE probe (x);
       INSERT INTO probe VALUES (1);
       CREATE TRIGGER empty_probe AFTER INSERT ON research_materials BEGIN DELETE FROM probe; END`,
    )
    const tables = countByTable(databasePath)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('Conferência final falhou')
    expect(output).toContain('probe')
    expect(output).toContain('desfeita')
    expectNoSecrets(output)
    expect(materials()).toEqual([])
    expect(countByTable(databasePath)).toEqual(tables)
  })

  it('says the database is in use when another process holds the write lock', async () => {
    const holder = new DatabaseSync(databasePath)
    holder.exec('BEGIN IMMEDIATE')

    try {
      const { failed, output } = await write()

      expect(failed).toBe(true)
      expect(output).toContain('O banco está em uso por outro processo; nada foi gravado')
      expectNoSecrets(output)
    } finally {
      holder.exec('ROLLBACK')
      holder.close()
    }

    expect(materials()).toEqual([])
  })

  it('refuses a backup path that already exists', async () => {
    writeFileSync(backupPath, '')
    const hash = hashOf(databasePath)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('backup')
    expect(hashOf(databasePath)).toBe(hash)
    expect(hashOf(backupPath)).toBe(createHash('sha256').digest('hex'))
  })

  it.each([
    ['to write without a backup', ['--gravar']],
    ['a backup without writing', ['--backup', 'unused.sqlite']],
  ])('refuses %s', async (_, flags) => {
    const hash = hashOf(databasePath)

    const { failed, output } = await importMaterials(...flags)

    expect(failed).toBe(true)
    expect(output).toContain('--gravar')
    expect(hashOf(databasePath)).toBe(hash)
  })

  it.each([
    ['without the curated list', { collection: 'collection.sqlite' }],
    ['with a curated list that does not exist', { collection: 'collection.sqlite', commentsWithoutQuote: 'x' }],
  ])('refuses a YouTube manifest %s', async (_, youtube: Record<string, string>) => {
    writeOrigins(makeMaterial(), youtube)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('commentsWithoutQuote')
    expect(existsSync(backupPath)).toBe(false)
    expect(materials()).toEqual([])
  })

  it.each([
    ['that is not JSON', `padeiro ${CURATED_TEXT}`],
    ['that is not a list', JSON.stringify({ videoId: LISTED_VIDEO, 'n': 3 })],
    ['with a key it does not know', JSON.stringify([{ videoId: LISTED_VIDEO, 'n': 3, texto: CURATED_TEXT }])],
    ['with the position written as text', JSON.stringify([{ videoId: LISTED_VIDEO, 'n': '3' }])],
  ])('refuses a curated list %s, without showing it', async (_, content) => {
    writeFileSync(join(directory, 'curated.json'), content)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('Lista curada de comentários inválida')
    expect(output).not.toContain('padeiro')
    expectNoSecrets(output)
    expect(materials()).toEqual([])
  })

  it('tells that the project does not exist', async () => {
    const { failed, output } = await runScript([databasePath, 'missing-project', manifestPath])

    expect(failed).toBe(true)
    expect(output).toContain('Projeto não encontrado')
  })

  it('tells that the manifest cannot be read', async () => {
    rmSync(manifestPath)

    const { failed, output } = await importMaterials()

    expect(failed).toBe(true)
    expect(output).toContain('Manifesto ausente ou com JSON inválido')
  })

  it('refuses an unknown option, telling the usage', async () => {
    const { failed, output } = await importMaterials('--apagar')

    expect(failed).toBe(true)
    expect(output).toContain('Opção desconhecida')
    expect(output).toContain('Uso')
  })

  it('tells only the type of an unexpected error', async () => {
    writeOrigins(makeMaterial({ transcricoes: [{ ...transcript, segmentos: `padeiro ${CURATED_TEXT}` }] }))

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('Falha inesperada (SyntaxError)')
    expect(output).not.toContain('padeiro')
    expectNoSecrets(output)
    expect(materials()).toEqual([])
  })

  it('keeps a classification copy of a withheld comment out of the database and counts it', async () => {
    const statement = {
      video_id: LISTED_VIDEO,
      marca: 'otter',
      natureza: 'elogio',
      tema: 'forno',
      afirmacao: 'fala do padeiro',
      trecho: CURATED_TEXT,
    }
    writeOrigins(makeMaterial({ class_afirmacoes: [statement] }))

    const { failed, output } = await write()

    expect(failed).toBe(false)
    expect(output).toContain('youtube: 2 retidos, 1 textos copiados de comentário retido')
    expectNoSecrets(output)
    expect(JSON.stringify(materials())).not.toContain(CURATED_TEXT)
  })

  it('stops on a repeated key, telling the kind and how many without the key', async () => {
    writeOrigins(makeMaterial({ transcricoes: [transcript, { ...transcript, idioma: 'en' }] }))

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('youtube/transcript: 1')
    expectNoSecrets(output)
    expect(materials()).toEqual([])
  })

  it('stops on an item above the limits of the route, without its content', async () => {
    const long = comment(1, `${KEPT_TEXT} ${'a'.repeat(20000)}`)
    writeOrigins(makeMaterial({ comentarios: [long] }))

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('youtube/comments: 1')
    expectNoSecrets(output)
    expect(output.length).toBeLessThan(2000)
    expect(materials()).toEqual([])
  })
})
