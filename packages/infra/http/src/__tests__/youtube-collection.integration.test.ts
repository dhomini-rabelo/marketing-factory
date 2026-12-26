import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { createID } from '@domain/base'
import { makeCompetitor } from '@domain/competitor-analysis/application/__tests__/factories/competitor'
import { makeYoutubeCollection } from '@domain/competitor-analysis/application/__tests__/factories/youtube-collection'
import { SqliteCompetitorRepository } from '@infra/db'
import type { ErrorBody } from '@infra/http/middlewares/error-handler'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type { YoutubeCollectionHttp } from '@infra/http/presenters/youtube-collection-presenter'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

const bakery = {
  name: 'Padaria do Bairro',
  platform: 'web',
  phase: 'no_customers',
  description: 'Padaria de bairro em Portugal',
}

const COLLECTOR_FOLDER = fileURLToPath(new URL('../../scripts/youtube-research/collector', import.meta.url))

const PRINT_REGISTRATION_BODIES = `
import contextlib, io, json, shutil, tempfile
from pathlib import Path
from unittest import mock
import coletor, gerar_plano, projeto, registro, selecionar
from fixtures import PADARIA, coletar

folder = Path(tempfile.mkdtemp())
try:
    source = folder / "source.json"
    source.write_text(json.dumps(PADARIA), encoding="utf-8")
    collection = gerar_plano.criar(source, "2030-05-10", folder / "collections")[0]
    with mock.patch.object(coletor, "TRAVA", folder / "lock"), contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
        coletar(collection, coletor, selecionar)
    database = coletor.abrir(collection / projeto.BANCO)

    def register(*statements):
        for statement in statements:
            database.execute(statement)
        database.commit()
        registro.main(["--pasta", str(collection)])

    register()
    register("INSERT INTO erros(tipo,chave,mensagem) VALUES('video','a','removed')")
    register("INSERT INTO erros(tipo,chave,mensagem,bloqueio) VALUES('busca','b','HTTP Error 429',1)")
    register("DELETE FROM erros", "DELETE FROM selecao WHERE tipo='comentarios'", "DELETE FROM comentarios_pedidos")
    database.close()
finally:
    shutil.rmtree(folder)
`

function printRegistrationBodies(): YoutubeCollectionHttp[] {
  const output = execFileSync('python3', ['-B', '-c', PRINT_REGISTRATION_BODIES], {
    cwd: COLLECTOR_FOLDER,
    encoding: 'utf-8',
  })

  return output
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line) as YoutubeCollectionHttp)
}

describe('youtube collection routes', () => {
  let app: TestApp
  let projectId: string

  beforeAll(async () => {
    app = await createTestApp()
  })

  afterAll(async () => {
    await app.dispose()
  })

  beforeEach(async () => {
    app.database.exec('DELETE FROM youtube_collections')
    projectId = (await request<ProjectHttp>('POST', '/projects', bakery)).body.id
    await new SqliteCompetitorRepository(app.database).replaceList({
      projectId: createID(projectId),
      competitors: ['Pão Trigal', 'Forno da Vila'].map((name) =>
        makeCompetitor({ name, projectId: createID(projectId) }),
      ),
    })
  })

  function request<Body>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  function save<Body = YoutubeCollectionHttp>(body: unknown = makeYoutubeCollection(), id = projectId) {
    return request<Body>('PUT', `/projects/${id}/youtube-research/collection`, body)
  }

  function read<Body = YoutubeCollectionHttp>(id = projectId) {
    return request<Body>('GET', `/projects/${id}/youtube-research/collection`)
  }

  it('records the collection, replaces it and reads the last one', async () => {
    const latest = makeYoutubeCollection({ collectedAt: '2026-12-25' })

    const first = await save()
    const second = await save(latest)
    const response = await read()

    expect([first.status, second.status, response.status]).toEqual([201, 200, 200])
    expect(response.body).toEqual(latest)
  })

  it('accepts every body printed by registro.py, as it is', async () => {
    const bodies = printRegistrationBodies()

    expect(bodies.map(({ status, stopReason }) => [status, stopReason])).toEqual([
      ['complete', null],
      ['complete', 'falharam 1 vídeos ou transcrições'],
      ['blocked', 'HTTP Error 429; falharam 1 vídeos ou transcrições'],
      ['partial', 'faltam o lote de comentários'],
    ])

    for (const body of bodies) {
      const saved = await save(body)

      expect(saved.body).toEqual(body)
      expect((await read()).body).toEqual(body)
    }
  })

  it.each(['partial', 'blocked'] as const)('requires stopReason when status is %s', async (status) => {
    const response = await save<ErrorBody>(makeYoutubeCollection({ status, stopReason: null }))

    expect(response.status).toBe(400)
    expect(response.body.error.fields?.map(({ field }) => field)).toEqual(['stopReason'])
  })

  it('names the invalid and unknown fields and records nothing', async () => {
    const response = await save<ErrorBody>({
      ...makeYoutubeCollection(),
      collectedAt: '25/12/2026',
      note: 'extra',
    })

    expect(response.status).toBe(400)
    expect(response.body.error.code).toBe('VALIDATION_ERROR')
    expect(response.body.error.fields?.map(({ field }) => field).sort()).toEqual(['collectedAt', 'note'])
    expect((await read()).status).toBe(404)
  })

  it('refuses a competitor that is not in the project list', async () => {
    const response = await save<ErrorBody>(
      makeYoutubeCollection({ competitors: [{ name: 'Moinho Novo', channelUrl: null, videos: 1 }] }),
    )

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('COMPETITOR_NOT_FOUND')
    expect(response.body.error.message).toContain('Moinho Novo')
  })

  it('answers 404 before a collection is recorded', async () => {
    const response = await read<ErrorBody>()

    expect(response.status).toBe(404)
    expect(response.body.error.code).toBe('YOUTUBE_COLLECTION_NOT_FOUND')
  })

  it('answers 404 for a project that does not exist, even with an invalid body', async () => {
    const responses = [
      await read<ErrorBody>('unknown'),
      await save<ErrorBody>(makeYoutubeCollection(), 'unknown'),
      await save<ErrorBody>({}, 'unknown'),
    ]

    expect(responses.map(({ status, body }) => [status, body.error.code])).toEqual(
      Array(3).fill([404, 'PROJECT_NOT_FOUND']),
    )
  })
})
