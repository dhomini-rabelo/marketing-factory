import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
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

  const RYE_LINK = 'https://example.com/centeio'
  const OTHER_LINK = 'https://example.com/outro'
  const POST_COLUMNS = { keyColumn: 'chave_forno', titleColumn: 'rotulo_forno', linkColumn: 'endereco_forno' }
  const REDDIT_SECRETS = ['_forno', 'centeio', 'Pão', 'Padeira', 'P1', 'planilha-a', 'lista-a']
  const posts = { kind: 'post', keyPrefix: 'planilha', ...POST_COLUMNS }

  function toTable(...lines: string[][]) {
    return `${lines.map((cells) => cells.join('\t')).join('\n')}\n`
  }

  function writeReddit(files: Record<string, string>, sets: Record<string, unknown>[]) {
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(directory, name), content)
    }

    writeFileSync(manifestPath, JSON.stringify({ reddit: sets }))
  }

  function detailedMaterials() {
    return materials().map(({ research, kind, item_key, title, link, collected_at, data }) => ({
      research,
      kind,
      item_key,
      title,
      link,
      collected_at,
      details: (JSON.parse(data as string) as { details: unknown[] }).details,
    }))
  }

  const detail = (label: string, value: string | number | boolean) => ({ label, value })

  const item = (kind: string, itemKey: string, title: string | null, link: string | null) => ({
    research: 'reddit',
    kind,
    item_key: itemKey,
    title,
    link,
    collected_at: null,
  })

  function expectNoRedditSecrets(output: string) {
    for (const secret of REDDIT_SECRETS) {
      expect(output).not.toContain(secret)
    }
  }

  function writePostSets() {
    writeReddit(
      {
        'planilha-a.tsv': toTable(
          ['chave_forno', 'rotulo_forno', 'massa', 'endereco_forno', 'outro_endereco'],
          ['P1', 'Pão de "centeio"', 'integral', '', OTHER_LINK],
          ['P2', 'Pão de milho', '', RYE_LINK, ''],
        ),
        'planilha-b.tsv': toTable(
          ['chave_forno', 'rotulo_forno', 'massa', 'fermento'],
          ['P1', 'Pão de "centeio"', 'integral', 'natural'],
          ['P2 ', 'Broa de milho', 'fina', ''],
        ),
        'lista-a.json': JSON.stringify([
          { chave_forno: 'P1', rotulo_forno: null, endereco_forno: '', fatias: 8, quente: false, fornadas: ['manhã'] },
        ]),
      },
      [
        { ...posts, files: ['planilha-a.tsv', 'planilha-b.tsv'] },
        { ...posts, keyPrefix: 'lista', files: ['lista-a.json'] },
      ],
    )
  }

  it('merges the two sheets into one item per key and keeps another set apart by its prefix', async () => {
    writePostSets()

    const first = await write()

    expect(first.failed).toBe(false)
    expect(first.output).toContain('reddit/post: 3 novos, 0 já estavam')
    expect(first.output).toContain('reddit: 0 retidos, 0 textos copiados de comentário retido, 0 linhas vazias')
    expectNoRedditSecrets(first.output)
    expect(detailedMaterials()).toEqual([
      {
        ...item('post', 'lista:P1', null, null),
        details: [detail('fatias', 8), detail('quente', false), detail('fornadas', '["manhã"]')],
      },
      {
        ...item('post', 'planilha:P1', 'Pão de "centeio"', null),
        details: [
          detail('massa', 'integral'),
          detail('outro_endereco', OTHER_LINK),
          detail('fermento', 'natural'),
        ],
      },
      {
        ...item('post', 'planilha:P2', 'Pão de milho', RYE_LINK),
        details: [detail('rotulo_forno', 'Broa de milho'), detail('massa', 'fina')],
      },
    ])

    backupPath = join(directory, 'second-backup.sqlite')
    const second = await write()

    expect(second.output).toContain('reddit/post: 0 novos, 3 já estavam')
  })

  it('saves ads and creators, the creator keyed by the name, and counts the empty lines', async () => {
    writeReddit(
      {
        'anuncios.tsv': toTable(['chave_forno', 'rotulo_forno'], ['1', 'Forno novo'], ['', '']),
        'criadores.tsv': toTable(['quem_assa', 'massa'], ['Padeira Inventada', 'doce']),
      },
      [
        {
          kind: 'ad',
          keyPrefix: 'anuncio',
          keyColumn: 'chave_forno',
          titleColumn: 'rotulo_forno',
          files: ['anuncios.tsv'],
        },
        {
          kind: 'creator',
          keyPrefix: 'criador',
          keyColumn: 'quem_assa',
          titleColumn: 'quem_assa',
          files: ['criadores.tsv'],
        },
      ],
    )

    const { failed, output } = await write()

    expect(failed).toBe(false)
    expect(output).toContain('reddit/ad: 1 novos, 0 já estavam')
    expect(output).toContain('reddit/creator: 1 novos, 0 já estavam')
    expect(output).toContain('1 linhas vazias')
    expectNoRedditSecrets(output)
    expect(detailedMaterials()).toEqual([
      { ...item('ad', 'anuncio:1', 'Forno novo', null), details: [] },
      {
        ...item('creator', 'criador:Padeira Inventada', 'Padeira Inventada', null),
        details: [detail('massa', 'doce')],
      },
    ])
  })

  const HEADER = ['chave_forno', 'rotulo_forno', 'endereco_forno']
  const ROW = ['P1', 'Pão de centeio', RYE_LINK]

  it.each([
    ['a key repeated in one file', 'planilha-a.tsv', toTable(HEADER, ROW, ROW), 'chave repetida'],
    ['a filled line without the key', 'planilha-a.tsv', toTable(HEADER, ['', 'Pão', '']), 'sem a chave'],
    ['a line with more cells than the header', 'planilha-a.tsv', toTable(HEADER, [...ROW, 'Pão']), 'colunas a mais'],
    ['a line with an extra cell that is empty', 'planilha-a.tsv', toTable(HEADER, ['P1', 'Pão', 'doce', '']), 'colunas a mais'],
    ['a line with fewer cells than the header', 'planilha-a.tsv', toTable(HEADER, ['P1', 'Pão']), 'linha 2: colunas a menos'],
    ['a column without a name', 'planilha-a.tsv', toTable([...HEADER, ''], [...ROW, 'Pão']), 'coluna 4 sem nome'],
    ['a repeated column', 'planilha-a.tsv', toTable([...HEADER, 'rotulo_forno'], ROW), 'coluna repetida'],
    ['a title column in no file', 'planilha-a.tsv', toTable(['chave_forno', 'endereco_forno'], ['P1', '']), 'título'],
    ['a link column in no file', 'planilha-a.tsv', toTable(['chave_forno', 'rotulo_forno'], ['P1', 'Pão']), 'link'],
    ['a list that is not JSON', 'lista-a.json', 'Pão de centeio', 'Arquivo inválido'],
    ['a list that is not a list', 'lista-a.json', JSON.stringify({ chave_forno: 'P1' }), 'Arquivo inválido'],
    ['a link that is not an address', 'planilha-a.tsv', toTable(HEADER, ['P1', 'Pão', 'centeio']), 'limites da rota'],
  ])('refuses %s, without showing names or content', async (_, name, content, message) => {
    writeReddit({ [name]: content }, [{ ...posts, files: [name] }])

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain(message)
    expectNoRedditSecrets(output)
    expect(materials()).toEqual([])
  })

  it('stops when two sets give the same prefixed key', async () => {
    const sheet = toTable(HEADER, ROW)
    writeReddit({ 'planilha-a.tsv': sheet, 'planilha-b.tsv': sheet }, [
      { ...posts, files: ['planilha-a.tsv'] },
      { ...posts, files: ['planilha-b.tsv'] },
    ])

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('Chaves repetidas no lote; nada foi gravado: reddit/post')
    expectNoRedditSecrets(output)
    expect(materials()).toEqual([])
  })

  const PILOT_POST = 'https://x.com/padaria_inventada/status/1001'
  const OTHER_POST = 'https://x.com/forno_inventado/status/1002'
  const X_SECRETS = ['_inventad', 'Pão', 'centeio', '1001', '1002', 'x.com']
  const pilot = { url: PILOT_POST, handle: 'padaria_inventada', followers: 12, lang: null, likes: 0, video: 0, photo: 1, text: 'Pão de centeio' }
  const other = { url: OTHER_POST, handle: 'forno_inventado', followers: 7, lang: 'pt', likes: 3, video: 1, photo: 0, text: '' }
  const emptyLine = { video: 0, photo: 0 }

  function writeX(...lines: (string | object)[]) {
    const content = lines.map((line) => (typeof line === 'string' ? line : JSON.stringify(line))).join('\n')

    writeFileSync(join(directory, 'sondagem.jsonl'), `${content}\n`)
    writeFileSync(manifestPath, JSON.stringify({ 'x': 'sondagem.jsonl' }))
  }

  function expectNoXSecrets(output: string) {
    for (const secret of X_SECRETS) {
      expect(output).not.toContain(secret)
    }
  }

  const xPost = (itemKey: string, link: string) => ({
    research: 'x',
    kind: 'post',
    item_key: itemKey,
    title: null,
    link,
    collected_at: null,
  })

  it('keys each X post by its id, counts the empty line and keeps one of an identical repetition', async () => {
    const reordered = Object.fromEntries(Object.entries(pilot).reverse())
    writeX(pilot, other, reordered, emptyLine)

    const first = await write()

    expect(first.failed).toBe(false)
    expect(first.output).toContain('x/post: 2 novos, 0 já estavam')
    expect(first.output).toContain(
      'x: 0 retidos, 0 textos copiados de comentário retido, 1 linhas vazias, 1 repetidas idênticas',
    )
    expectNoXSecrets(first.output)
    expect(detailedMaterials()).toEqual([
      {
        ...xPost('1001', PILOT_POST),
        details: [
          detail('handle', 'padaria_inventada'),
          detail('followers', 12),
          detail('likes', 0),
          detail('video', 0),
          detail('photo', 1),
          detail('text', 'Pão de centeio'),
        ],
      },
      {
        ...xPost('1002', OTHER_POST),
        details: [
          detail('handle', 'forno_inventado'),
          detail('followers', 7),
          detail('lang', 'pt'),
          detail('likes', 3),
          detail('video', 1),
          detail('photo', 0),
        ],
      },
    ])

    backupPath = join(directory, 'second-backup.sqlite')
    const second = await write()

    expect(second.output).toContain('x/post: 0 novos, 2 já estavam')
  })

  it('takes the X address from both domains, over http and https', async () => {
    const addresses = ['http://twitter.com/forno_inventado/status/7', 'https://www.x.com/forno_inventado/status/8']
    writeX(...addresses.map((url) => ({ ...pilot, url })))

    const { failed } = await write()

    expect(failed).toBe(false)
    expect(materials().map(({ link }) => link)).toEqual(addresses)
  })

  it.each([
    ['an address of another domain', [{ ...pilot, url: 'https://forno.example/status/1001' }], 'X, linha 1: endereço sem o id'],
    ['a domain that only starts as X', [{ ...pilot, url: 'https://x.com.forno.example/a/status/1001' }], 'X, linha 1: endereço sem o id'],
    ['an address that is not http', [{ ...pilot, url: 'javascript://x.com/a/status/1001' }], 'X, linha 1: endereço sem o id'],
    ['a number that loses digits', [pilot, '{"url":"https://x.com/a/status/1002","numero":9007199254740993}'], 'X, linha 2: número grande demais'],
    ['a nested number that loses digits', ['{"url":"https://x.com/a/status/1002","dados":{"numero":-9007199254740993}}'], 'X, linha 1: número grande demais'],
    ['a post repeated with another content', [pilot, { ...pilot, likes: 9 }], 'X, linha 2: post repetido'],
    ['a filled line without the address', [pilot, { handle: 'forno_inventado', video: 0 }], 'X, linha 2: linha preenchida sem'],
    ['an address without the post id', [{ ...pilot, url: 'https://x.com/padaria_inventada' }], 'X, linha 1: endereço sem o id'],
    ['a line that is not JSON', [pilot, 'Pão de centeio'], 'X, linha 2: Arquivo inválido'],
    ['a line that is not a record', ['["Pão de centeio"]'], 'X, linha 1: Arquivo inválido'],
  ])('refuses %s in the X file, without showing content', async (_, lines, message) => {
    writeX(...lines)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain(message)
    expectNoXSecrets(output)
    expect(materials()).toEqual([])
  })

  const SAVED_CODE = 'PaoSalvo001'
  const NEW_CODE = 'BroaNova002'
  const UNTYPED_CODE = 'MiolNovo003'
  const INSTAGRAM_SECRETS = ['PaoSalvo', 'BroaNova', 'MiolNovo', 'centeio', 'padaria_inventada']
  const addressOf = (code: string) => `https://www.instagram.com/p/${code}/`
  const readPost = {
    codigo: NEW_CODE,
    link: addressOf(NEW_CODE),
    tema_confirmado: null,
    tipo: 'GraphVideo',
    conta: 'padaria_inventada',
    curtidas: 0,
    legenda_trecho: '',
    fala: [{ ini: 0, fim: 2, texto: 'centeio' }],
    lido_em: '2026-12-24T10:00:00-03:00',
  }
  const untypedPost = { codigo: UNTYPED_CODE, link: addressOf(UNTYPED_CODE), tipo: null, conta: null }

  function writeInstagram(...files: (string | object)[]) {
    mkdirSync(join(directory, 'leitura', 'posts'), { recursive: true })

    for (const [index, file] of files.entries()) {
      const content = typeof file === 'string' ? file : JSON.stringify(file)

      writeFileSync(join(directory, 'leitura', 'posts', `${index}.json`), content)
    }

    writeFileSync(manifestPath, JSON.stringify({ instagram: 'leitura' }))
  }

  function saveCollectedPost(code: string) {
    execute(
      databasePath,
      `INSERT INTO instagram_collections (id, project_id, started_at, opened_by, created_at)
         VALUES ('c1', '${projectId}', '2026-12-23', 'claude', '2026-12-23');
       INSERT INTO instagram_posts
         (collection_id, code, link, published_at, published_at_source, format, read_at, data, not_measured)
         VALUES ('c1', '${code}', '${addressOf(code)}', '2026-12-01', 'page', 'video', '2026-12-23', '{}', '{}')`,
    )
  }

  function collectedPosts() {
    return query(databasePath, 'SELECT * FROM instagram_posts')
  }

  function expectNoInstagramSecrets(output: string) {
    for (const secret of INSTAGRAM_SECRETS) {
      expect(output).not.toContain(secret)
    }
  }

  const instagramPost = (itemKey: string, collectedAt: string | null) => ({
    research: 'instagram',
    kind: 'post',
    item_key: itemKey,
    title: null,
    link: addressOf(itemKey),
    collected_at: collectedAt,
  })

  it('saves only the Instagram posts that the collection does not have, the untyped one as such', async () => {
    saveCollectedPost(SAVED_CODE)
    writeInstagram(
      { ...readPost, codigo: SAVED_CODE, link: addressOf(SAVED_CODE) },
      readPost,
      untypedPost,
      { ...readPost, codigo: ` ${SAVED_CODE} `, link: addressOf(SAVED_CODE) },
    )
    const before = collectedPosts()

    const first = await write()

    expect(first.failed).toBe(false)
    expect(first.output).toContain('instagram/post: 2 novos, 0 já estavam')
    expectNoInstagramSecrets(first.output)
    expect(collectedPosts()).toEqual(before)
    expect(detailedMaterials()).toEqual([
      {
        ...instagramPost(NEW_CODE, '2026-12-24'),
        details: [
          detail('tipo', 'GraphVideo'),
          detail('conta', 'padaria_inventada'),
          detail('curtidas', 0),
          detail('fala', JSON.stringify(readPost.fala)),
          detail('lido_em', readPost.lido_em),
        ],
      },
      { ...instagramPost(UNTYPED_CODE, null), details: [] },
    ])

    backupPath = join(directory, 'second-backup.sqlite')
    const second = await write()

    expect(second.output).toContain('instagram/post: 0 novos, 2 já estavam')
  })

  it.each([
    ['a file that is not JSON', [readPost, 'Pão de centeio'], 'Instagram, arquivo 2: Arquivo inválido'],
    ['a file that is not a record', ['["Pão de centeio"]'], 'Instagram, arquivo 1: Arquivo inválido'],
    ['a post without the code', [{ ...readPost, codigo: '' }], 'Instagram, arquivo 1: post sem o código'],
    ['a link that is not http', [{ ...readPost, link: 'javascript:alert(1)' }], 'limites da rota'],
    ['a posts folder without any JSON file', [], 'Instagram: subpasta posts sem arquivo .json'],
    [
      'a number too large to keep its digits',
      ['{"codigo":"Inventado9","curtidas":9007199254740993}'],
      'Instagram, arquivo 1: número grande demais',
    ],
  ])('refuses %s in the Instagram folder, without showing content', async (_, files, message) => {
    saveCollectedPost(SAVED_CODE)
    writeInstagram(...files)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain(message)
    expectNoInstagramSecrets(output)
    expect(materials()).toEqual([])
  })

  it('does not take the collection of another project as collected', async () => {
    saveCollectedPost(SAVED_CODE)
    execute(
      databasePath,
      `CREATE TABLE other_project AS SELECT * FROM projects WHERE id = '${projectId}';
        UPDATE other_project SET id = 'outro';
        INSERT INTO projects SELECT * FROM other_project;
        DROP TABLE other_project;
        INSERT INTO instagram_collections (id, project_id, started_at, opened_by, created_at)
          VALUES ('c2', 'outro', '2026-12-23', 'claude', '2026-12-23');
        INSERT INTO instagram_posts
          (collection_id, code, link, published_at, published_at_source, format, read_at, data, not_measured)
          VALUES ('c2', '${NEW_CODE}', '${addressOf(NEW_CODE)}', '2026-12-01', 'page', 'video', '2026-12-23', '{}', '{}')`,
    )
    writeInstagram(readPost)

    const { output } = await write()

    expect(output).toContain('instagram/post: 1 novos, 0 já estavam')
  })

  it('refuses an Instagram folder without the posts inside', async () => {
    saveCollectedPost(SAVED_CODE)
    writeFileSync(manifestPath, JSON.stringify({ instagram: '.' }))

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('Instagram: pasta sem a subpasta posts')
  })

  it('refuses the Instagram folder when the project has no collected post', async () => {
    writeInstagram(readPost)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('O projeto não tem posts do Instagram gravados no banco')
    expectNoInstagramSecrets(output)
    expect(materials()).toEqual([])
  })

  const SAVED_SLUG = 'padaria-inventada'
  const NEW_SLUG = 'forno-inventado'
  const UNLINKED_SLUG = 'miolo-inventado'
  const LINKEDIN_SECRETS = ['inventad', 'Inventad', 'Forno', 'forno.example', 'linkedin.com']
  const pageOf = (slug: string) => `https://www.linkedin.com/company/${slug}`
  const newPage = {
    competitor: 'Forno Inventado',
    slug: NEW_SLUG,
    role: 'main',
    declaredUrl: 'https://forno.example',
    linkedinUrl: pageOf(NEW_SLUG),
    method: 'google_search',
    followers: '31',
    candidates: [{ name: 'Forno', url: pageOf('forno'), followers: 2 }],
  }
  const unlinkedPage = { competitor: 'Miolo Inventado', slug: UNLINKED_SLUG, linkedinUrl: null }

  function writeLinkedin(content: string | object) {
    writeFileSync(join(directory, 'paginas.json'), typeof content === 'string' ? content : JSON.stringify(content))
    writeFileSync(manifestPath, JSON.stringify({ linkedin: 'paginas.json' }))
  }

  const writePages = (...competitors: object[]) =>
    writeLinkedin({ collectedAt: '2026-12-24T10:00:00-03:00', competitors })

  function saveCollectedPage(pageUrl: string) {
    execute(
      databasePath,
      `INSERT INTO linkedin_competitors
         (id, project_id, normalized_name, name, collected_at, status, followers, post_count, data)
         VALUES ('l1', '${projectId}', 'padaria', 'Padaria', '2026-12-23', 'complete', 1, 0,
           '${JSON.stringify({ pageUrl })}')`,
    )
  }

  function collectedPages() {
    return query(databasePath, 'SELECT * FROM linkedin_competitors')
  }

  function expectNoLinkedinSecrets(output: string) {
    for (const secret of LINKEDIN_SECRETS) {
      expect(output).not.toContain(secret)
    }
  }

  const linkedinPage = (itemKey: string, title: string, link: string | null) => ({
    research: 'linkedin',
    kind: 'page',
    item_key: itemKey,
    title,
    link,
    collected_at: '2026-12-24',
  })

  it('saves only the LinkedIn pages that no collected competitor has, without a new competitor', async () => {
    saveCollectedPage('https://br.linkedin.com/company/Padaria-Inventada/?viewAsMember=true')
    writePages({ ...newPage, slug: SAVED_SLUG, linkedinUrl: pageOf(SAVED_SLUG) }, newPage, unlinkedPage)
    const before = collectedPages()

    const first = await write()

    expect(first.failed).toBe(false)
    expect(first.output).toContain('linkedin/page: 2 novos, 0 já estavam')
    expect(first.output).toContain('linhas vazias, 1 fora por já coletadas')
    expectNoLinkedinSecrets(first.output)
    expect(collectedPages()).toEqual(before)
    expect(detailedMaterials()).toEqual([
      {
        ...linkedinPage(NEW_SLUG, 'Forno Inventado', pageOf(NEW_SLUG)),
        details: [
          detail('role', 'main'),
          detail('declaredUrl', 'https://forno.example'),
          detail('method', 'google_search'),
          detail('followers', '31'),
          detail('candidates', JSON.stringify(newPage.candidates)),
          detail('collectedAt', '2026-12-24T10:00:00-03:00'),
        ],
      },
      {
        ...linkedinPage(UNLINKED_SLUG, 'Miolo Inventado', null),
        details: [detail('collectedAt', '2026-12-24T10:00:00-03:00')],
      },
    ])

    backupPath = join(directory, 'second-backup.sqlite')
    const second = await write()

    expect(second.output).toContain('linkedin/page: 0 novos, 2 já estavam')
  })

  it.each([
    ['a file that is not JSON', 'Forno Inventado', 'LinkedIn: Arquivo inválido'],
    ['a file without the list of competitors', { forno: [] }, 'LinkedIn: Arquivo inválido'],
    ['a file with an unknown field at the top', { competitors: [newPage], forno: 'inventado' }, 'LinkedIn: Arquivo inválido'],
    ['a page without the slug', { competitors: [newPage, { ...newPage, slug: ' ' }] }, 'LinkedIn, página 2: sem o slug'],
    [
      'a page address on another domain',
      { competitors: [newPage, { ...unlinkedPage, linkedinUrl: 'https://linkedin.com.forno.example/company/inventada' }] },
      'LinkedIn, página 2: endereço fora do LinkedIn',
    ],
    [
      'a page address on a domain that only ends like LinkedIn',
      { competitors: [{ ...newPage, linkedinUrl: 'https://forno-inventadolinkedin.com/company/x' }] },
      'LinkedIn, página 1: endereço fora do LinkedIn',
    ],
    [
      'a number too large to keep its digits',
      '{"competitors":[{"slug":"forno-inventado","followers":9007199254740993}]}',
      'LinkedIn: número grande demais',
    ],
  ])('refuses %s as the LinkedIn file, without showing content', async (_, content, message) => {
    saveCollectedPage(pageOf(SAVED_SLUG))
    writeLinkedin(content)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain(message)
    expectNoLinkedinSecrets(output)
    expect(materials()).toEqual([])
  })

  const PAGE_READ_AT = '2026-12-20T08:00:00-03:00'
  const FILE_READ_AT = '2026-12-24T10:00:00-03:00'

  it.each([
    { rule: 'the date of the page over the date of the file', fileReadAt: FILE_READ_AT, pageReadAt: PAGE_READ_AT, kept: PAGE_READ_AT },
    { rule: 'the date of the page when the file has none', fileReadAt: undefined, pageReadAt: PAGE_READ_AT, kept: PAGE_READ_AT },
    { rule: 'the date of the file when the one of the page is blank', fileReadAt: FILE_READ_AT, pageReadAt: ' ', kept: FILE_READ_AT },
  ])('keeps, for a LinkedIn page, $rule', async ({ fileReadAt, pageReadAt, kept }) => {
    saveCollectedPage(pageOf(SAVED_SLUG))
    writeLinkedin({ collectedAt: fileReadAt, competitors: [{ ...unlinkedPage, collectedAt: pageReadAt }] })

    const { failed } = await write()

    expect(failed).toBe(false)
    expect(detailedMaterials()).toEqual([
      {
        ...linkedinPage(UNLINKED_SLUG, 'Miolo Inventado', null),
        collected_at: kept.slice(0, 10),
        details: [detail('collectedAt', kept)],
      },
    ])
  })

  it('counts every LinkedIn page left out, even when none is saved', async () => {
    saveCollectedPage(pageOf(NEW_SLUG))
    writePages(newPage)

    const { failed, output } = await write()

    expect(failed).toBe(false)
    expect(output).toContain('linkedin: 0 retidos')
    expect(output).toContain('1 fora por já coletadas')
    expect(materials()).toEqual([])
  })

  it('accepts a LinkedIn page address on a country subdomain', async () => {
    saveCollectedPage(pageOf(SAVED_SLUG))
    writePages({ ...newPage, linkedinUrl: `https://br.linkedin.com/company/${NEW_SLUG}` })

    const { output } = await write()

    expect(output).toContain('linkedin/page: 1 novos, 0 já estavam')
  })

  const collectionOf = (id: string) => ({
    projectId: id,
    projectName: 'Padaria Inventada',
    apiBaseUsed: 'https://forno.example/api',
  })

  it.each([
    ['for the destination project', () => projectId],
    ['with a blank project', () => ' '],
  ])('accepts the LinkedIn file that says it was collected %s, without saving that', async (_, fileProject) => {
    saveCollectedPage(pageOf(SAVED_SLUG))
    writeLinkedin({ ...collectionOf(fileProject()), competitors: [unlinkedPage] })

    const { failed } = await write()

    expect(failed).toBe(false)
    expect(detailedMaterials()).toEqual([
      { ...linkedinPage(UNLINKED_SLUG, 'Miolo Inventado', null), collected_at: null, details: [] },
    ])
  })

  it('refuses the LinkedIn file collected for another project, without saying which', async () => {
    saveCollectedPage(pageOf(SAVED_SLUG))
    writeLinkedin({ ...collectionOf('projeto-inventado'), competitors: [newPage] })

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('LinkedIn: a coleta é de outro projeto')
    expectNoLinkedinSecrets(output)
    expect(materials()).toEqual([])
  })

  it('accepts a LinkedIn page address with spaces around it and saves it without them', async () => {
    saveCollectedPage(pageOf(SAVED_SLUG))
    writePages({ ...newPage, linkedinUrl: ` ${pageOf(NEW_SLUG)} ` })

    const { failed } = await write()

    expect(failed).toBe(false)
    expect(materials()).toEqual([expect.objectContaining({ item_key: NEW_SLUG, link: pageOf(NEW_SLUG) })])
  })

  it('refuses the LinkedIn file when the project has no collected competitor', async () => {
    writePages(newPage)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('O projeto não tem concorrentes do LinkedIn gravados no banco')
    expectNoLinkedinSecrets(output)
    expect(materials()).toEqual([])
  })

  const SAVED_SEARCH = 'centeio inventado'
  const OTHER_SAVED_SEARCH = 'farinha inventada'
  const NEW_SEARCH = 'levain inventado'
  const LAST_SEARCH = 'massa inventada'
  const TIKTOK_SECRETS = ['inventad', 'centeio', 'levain']
  const searchAt = (text: string, listed: boolean) => ({
    ts: '2026-12-24T10:00:00.000Z',
    text,
    entrega: 'entrega-um',
    naLista: listed,
  })

  function writeTiktok(content: string | object) {
    writeFileSync(join(directory, 'buscas.json'), typeof content === 'string' ? content : JSON.stringify(content))
    writeFileSync(manifestPath, JSON.stringify({ tiktok: 'buscas.json' }))
  }

  function saveRound(id: string, ...texts: string[]) {
    const data = { web: { searches: texts.map((text) => ({ text, competitor: null })) } }

    execute(
      databasePath,
      `INSERT INTO tiktok_rounds (id, project_id, collected_at, created_at, saved_at, data)
         VALUES ('${id}', '${projectId}', '2026-12-23', '2026-12-23', '2026-12-23', '${JSON.stringify(data)}')`,
    )
  }

  function savedRounds() {
    return query(databasePath, 'SELECT * FROM tiktok_rounds ORDER BY id')
  }

  function expectNoTiktokSecrets(output: string) {
    for (const secret of TIKTOK_SECRETS) {
      expect(output).not.toContain(secret)
    }
  }

  const tiktokSearch = (text: string, listed: boolean) => ({
    research: 'tiktok',
    kind: 'search',
    item_key: text,
    title: text,
    link: null,
    collected_at: '2026-12-24',
    details: [
      detail('ts', '2026-12-24T10:00:00.000Z'),
      detail('entrega', 'entrega-um'),
      detail('naLista', listed),
    ],
  })

  it('saves only the TikTok searches that no round has, without a link and without touching the rounds', async () => {
    saveRound('r1', SAVED_SEARCH)
    saveRound('r2', OTHER_SAVED_SEARCH)
    writeTiktok([
      searchAt(SAVED_SEARCH, true),
      searchAt(OTHER_SAVED_SEARCH, false),
      searchAt(NEW_SEARCH, false),
      searchAt(LAST_SEARCH, true),
    ])
    const before = savedRounds()

    const first = await write()

    expect(first.failed).toBe(false)
    expect(first.output).toContain('tiktok/search: 2 novos, 0 já estavam')
    expectNoTiktokSecrets(first.output)
    expect(savedRounds()).toEqual(before)
    expect(detailedMaterials()).toEqual([tiktokSearch(NEW_SEARCH, false), tiktokSearch(LAST_SEARCH, true)])

    backupPath = join(directory, 'second-backup.sqlite')
    const second = await write()

    expect(second.output).toContain('tiktok/search: 0 novos, 2 já estavam')
  })

  it.each([
    ['a file that is not JSON', 'centeio inventado', 'TikTok: Arquivo inválido'],
    ['a file that is not a list', { text: 'centeio inventado' }, 'TikTok: Arquivo inválido'],
    ['a search without the text', [searchAt(NEW_SEARCH, false), searchAt(' ', false)], 'TikTok, busca 2: sem o texto'],
    ['an empty list of searches', [], 'TikTok: Arquivo inválido'],
  ])('refuses %s as the TikTok file, without showing content', async (_, content, message) => {
    saveRound('r1', SAVED_SEARCH)
    writeTiktok(content)

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain(message)
    expectNoTiktokSecrets(output)
    expect(materials()).toEqual([])
  })

  it.each([
    ['saved round', []],
    ['search in its saved round', ['r1']],
  ])('refuses the TikTok file when the project has no %s', async (_, roundsWithoutSearch) => {
    roundsWithoutSearch.forEach((id) => saveRound(id))
    writeTiktok([searchAt(NEW_SEARCH, false)])

    const { failed, output } = await write()

    expect(failed).toBe(true)
    expect(output).toContain('O projeto não tem busca de rodada do TikTok gravada no banco')
    expectNoTiktokSecrets(output)
    expect(materials()).toEqual([])
  })
})
