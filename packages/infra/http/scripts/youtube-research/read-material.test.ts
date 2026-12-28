import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { ResearchDetails, ResearchMaterialItem } from '@domain/competitor-analysis'
import { createResearchSource, type FixtureMaterial } from '../fixtures/youtube-research-source'
import { readMaterial } from './read-material'
import { ResearchSource } from './research-source'
import type { StructuredResearch } from './utils/structured-research'

const CLASSIFIED_VIDEO = 'classified01'

const EMPTY_RESEARCH: StructuredResearch = { videos: [], competitors: [], creators: [] }

describe('readMaterial', () => {
  let directory: string
  let sources = 0

  beforeEach(() => {
    directory = mkdtempSync(join(tmpdir(), 'youtube-material-'))
  })

  afterEach(() => {
    rmSync(directory, { recursive: true, force: true })
  })

  function read(material?: FixtureMaterial, research: StructuredResearch = EMPTY_RESEARCH) {
    sources += 1
    const path = join(directory, `collection-${sources}.sqlite`)

    createResearchSource(
      path,
      [{ videoId: CLASSIFIED_VIDEO, position: 1, text: 'Quanto custa?', likes: 1 }],
      undefined,
      material,
    )
    const source = new ResearchSource(path)
    const items = readMaterial(source, research)

    source.close()

    return items
  }

  function find(items: ResearchMaterialItem[], kind: string, itemKey: string) {
    return items.filter((item) => item.kind === kind && item.itemKey === itemKey)
  }

  function detailsOf(item: ResearchMaterialItem) {
    return (item.data as ResearchDetails).details
  }

  it('leaves out a video that is only a theme of the document', () => {
    const items = read(
      {
        videos_do_canal: [{ canal_id: 'channel-1', video_id: 'themed', titulo: 'Tema' }],
        video_temas: [{ video_id: 'themed', tema: 'atas', oficial: 0 }],
        selecao: [{ tipo: 'video', chave: 'themed', ordem: 1, motivo: 'escolhido' }],
      },
      { ...EMPTY_RESEARCH, topics: { videos: [{ id: 'themed' }] } },
    )

    expect(find(items, 'video', 'themed')).toEqual([])
  })

  it('brings a video of the document once, with its description', () => {
    const items = read(
      {
        videos: [
          {
            video_id: 'described',
            titulo: 'Como gravar',
            descricao: 'Passo a passo',
            coletado_em: '2026-12-20 10:30:00',
          },
        ],
        videos_do_canal: [{ canal_id: 'channel-1', video_id: 'described', titulo: 'Outro título' }],
      },
      { ...EMPTY_RESEARCH, videos: [{ id: 'described' }] },
    )
    const found = find(items, 'video', 'described')

    expect(found).toHaveLength(1)
    expect(found[0]).toMatchObject({
      title: 'Como gravar',
      link: 'https://www.youtube.com/watch?v=described',
      collectedAt: '2026-12-20',
    })
    expect(detailsOf(found[0])).toContainEqual({ label: 'Descrição', value: 'Passo a passo' })
    expect(detailsOf(found[0])).toContainEqual({ label: 'Coletado em', value: '2026-12-20 10:30:00' })
  })

  it('makes one item of a video listed by a channel and found by a search', () => {
    const items = read(
      {
        videos_do_canal: [{ canal_id: 'channel-1', video_id: 'listed', titulo: 'Da lista', views: 10 }],
        resultados_busca: [
          { busca_id: 1, posicao: 1, tipo: 'video', video_id: 'listed', titulo: 'Da busca' },
          { busca_id: 1, posicao: 2, tipo: 'video', video_id: 'searched', titulo: 'Só na busca' },
        ],
      },
      { ...EMPTY_RESEARCH, competitors: [{ videos: [{ id: 'official' }] }] },
    )

    expect(find(items, 'video', 'listed')).toHaveLength(1)
    expect(find(items, 'video', 'listed')[0]).toMatchObject({ title: 'Da lista', collectedAt: null })
    expect(detailsOf(find(items, 'video', 'listed')[0])).toContainEqual({ label: 'Visualizações', value: 10 })
    expect(find(items, 'video', 'searched')[0]).toMatchObject({ title: 'Só na busca' })
  })

  it('carries the reason of a discarded video, off topic video and official theme', () => {
    const items = read(
      {
        descartes: [{ video_id: 'discarded', titulo: 'Descartado', motivo: 'curto demais' }],
        videos_fora_do_assunto: [{ video_id: 'discarded', motivo: 'outro assunto' }],
        video_temas: [{ video_id: 'discarded', tema: 'atas', oficial: 1 }],
      },
      { ...EMPTY_RESEARCH, videos: [{ id: 'discarded' }] },
    )
    const [item] = find(items, 'video', 'discarded')

    expect(item.title).toBe('Descartado')
    expect(detailsOf(item)).toContainEqual({ label: 'Motivo', value: 'curto demais' })
    expect(detailsOf(item)).toContainEqual({ label: 'Motivo', value: 'outro assunto' })
    expect(detailsOf(item)).toContainEqual({ label: 'Tema', value: 'atas' })
  })

  it('brings the collected channels with their reading under the translated or own column name', () => {
    const items = read(
      {
        canais: [
          {
            chave: '@padaria',
            canal_id: 'UC-collected',
            nome: 'Padaria',
            descricao: 'Pães',
            coletado_em: '2026-12-21 08:00:00',
          },
        ],
        class_canais: [{ canal_id: 'UC-collected', nicho: 'pão', adequacao_projeto: 2 }],
      },
      { ...EMPTY_RESEARCH, creators: [{ channelId: 'UC-collected' }] },
    )
    const [channel] = find(items, 'channel', 'UC-collected')

    expect(channel).toMatchObject({
      title: 'Padaria',
      link: 'https://www.youtube.com/channel/UC-collected',
      collectedAt: '2026-12-21',
    })
    expect(detailsOf(channel)).toContainEqual({ label: 'Descrição', value: 'Pães' })
    expect(detailsOf(channel)).toContainEqual({ label: 'Nicho', value: 'pão' })
    expect(detailsOf(channel)).toContainEqual({ label: 'Adequação ao projeto', value: 2 })
  })

  it('brings a channel found by a search only when it is not a creator of the document', () => {
    const result = (posicao: number, canalId: string) => ({
      busca_id: 1,
      posicao,
      tipo: 'canal',
      canal_id: canalId,
      canal: `Canal ${canalId}`,
    })

    const items = read(
      { resultados_busca: [result(1, 'UC-creator'), result(2, 'UC-found')] },
      { ...EMPTY_RESEARCH, creators: [{ channelId: 'UC-creator' }] },
    )

    expect(items.filter((item) => item.kind === 'channel').map((item) => item.itemKey)).toEqual(['UC-found'])
    expect(find(items, 'channel', 'UC-found')[0]).toMatchObject({
      title: 'Canal UC-found',
      collectedAt: null,
    })
  })

  it('brings each search with all its results in order', () => {
    const items = read({
      buscas: [{ id: 2, termo: 'gravar reunião', idioma: 'pt', em: '2026-12-22 09:00:00' }],
      resultados_busca: [10, 2, 1].map((posicao) => ({
        busca_id: 2,
        posicao,
        tipo: 'video',
        video_id: `result-${posicao}`,
      })),
    })
    const [search] = find(items, 'search', '2')
    const results = detailsOf(search).filter((detail) => /^\d+$/.test(detail.label))

    expect(search).toMatchObject({ title: 'gravar reunião', link: null, collectedAt: '2026-12-22' })
    expect(results.map((detail) => detail.label)).toEqual(['1', '2', '10'])
    expect(JSON.parse(String(results[0].value))).toMatchObject({ video_id: 'result-1' })
    expect(detailsOf(search)).toContainEqual({ label: 'Termo', value: 'gravar reunião' })
  })

  it('gives the same data when the same rows were written in another order', () => {
    const mentions = [
      { video_id: 'twice', marca: 'otter', tom: 'neutro', veredito: 'serve' },
      { video_id: 'twice', marca: 'fathom', tom: 'positivo', veredito: 'boa' },
    ]

    expect(read({ class_mencoes: [...mentions].reverse() })).toEqual(read({ class_mencoes: mentions }))
  })

  it('reads only what exists in a collection without the newer tables', () => {
    const items = read()

    expect(items.map((item) => [item.kind, item.itemKey])).toEqual([
      ['video', CLASSIFIED_VIDEO],
      ['search', '1'],
    ])
  })
})
