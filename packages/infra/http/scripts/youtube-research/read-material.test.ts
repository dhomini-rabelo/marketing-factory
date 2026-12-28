import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type {
  ResearchComments,
  ResearchDetails,
  ResearchMaterialItem,
} from '@domain/competitor-analysis'
import { createResearchSource, type FixtureMaterial } from '../fixtures/youtube-research-source'
import { readMaterial } from './read-material'
import { ResearchSource } from './research-source'
import type { StructuredResearch } from './utils/structured-research'

const CLASSIFIED_VIDEO = 'classified01'

const EMPTY_RESEARCH: StructuredResearch = { videos: [], competitors: [], creators: [], comments: [] }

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
    return readAll(material, research).items
  }

  function readAll(
    material?: FixtureMaterial,
    research: StructuredResearch = EMPTY_RESEARCH,
    withoutQuote = new Set<string>(),
  ) {
    sources += 1
    const path = join(directory, `collection-${sources}.sqlite`)

    createResearchSource(
      path,
      [{ videoId: CLASSIFIED_VIDEO, position: 1, text: 'Quanto custa?', likes: 1 }],
      undefined,
      material,
    )
    const source = new ResearchSource(path)
    const read = readMaterial(source, research, withoutQuote)

    source.close()

    return read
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

  it('keeps the list numbers of a discarded video outside the document', () => {
    const items = read({
      descartes: [{ video_id: 'discarded', titulo: 'Descartado', motivo: 'curto demais' }],
      videos_do_canal: [{ canal_id: 'channel-1', video_id: 'discarded', views: 10, duracao: 60 }],
    })
    const found = find(items, 'video', 'discarded')

    expect(found).toHaveLength(1)
    expect(detailsOf(found[0])).toContainEqual({ label: 'Motivo', value: 'curto demais' })
    expect(detailsOf(found[0])).toContainEqual({ label: 'Visualizações', value: 10 })
    expect(detailsOf(found[0])).toContainEqual({ label: 'Duração (s)', value: 60 })
  })

  it('keeps the search result of an off topic video outside the document', () => {
    const items = read({
      videos_fora_do_assunto: [{ video_id: 'off-topic', motivo: 'outro assunto' }],
      resultados_busca: [
        { busca_id: 1, posicao: 1, tipo: 'video', video_id: 'off-topic', titulo: 'Achado', views: 7 },
      ],
    })
    const [item] = find(items, 'video', 'off-topic')

    expect(item.title).toBe('Achado')
    expect(detailsOf(item)).toContainEqual({ label: 'Motivo', value: 'outro assunto' })
    expect(detailsOf(item)).toContainEqual({ label: 'Visualizações', value: 7 })
  })

  it.each([
    ['videos', { videos: [{ id: 'documented' }] }],
    ['competitors', { competitors: [{ videos: [{ id: 'documented' }] }] }],
    ['topics', { topics: { videos: [{ id: 'documented' }] } }],
  ])('leaves out a listed video the document has in %s', (_origin, documented) => {
    const items = read(
      { videos_do_canal: [{ canal_id: 'channel-1', video_id: 'documented', titulo: 'Já está' }] },
      { ...EMPTY_RESEARCH, ...documented },
    )

    expect(find(items, 'video', 'documented')).toEqual([])
  })

  it('orders rows that differ only by an invisible character the same way', () => {
    const rows = ['Aula', 'Aula\u200b'].map((titulo) => ({
      canal_id: 'channel-1',
      video_id: 'invisible',
      titulo,
    }))
    const [written] = find(read({ videos_do_canal: rows }), 'video', 'invisible')
    const [reversed] = find(read({ videos_do_canal: [...rows].reverse() }), 'video', 'invisible')

    expect(reversed.data).toEqual(written.data)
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
        class_canais: [
          { canal_id: 'UC-collected', nicho: 'pão', adequacao_projeto: 2, coluna_nova: 'sem tradução' },
        ],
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
    expect(detailsOf(channel)).toContainEqual({ label: 'coluna_nova', value: 'sem tradução' })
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

  function commentRow(position: number, texto: string, overrides: Record<string, string | number | null> = {}) {
    return {
      video_id: CLASSIFIED_VIDEO,
      'n': position,
      texto,
      likes: position,
      eh_resposta: 0,
      do_dono_do_canal: 0,
      publicado: '2026-12-01',
      ...overrides,
    }
  }

  function commentReading(position: number) {
    return { video_id: CLASSIFIED_VIDEO, 'n': position, natureza: 'elogio', tema: 'aula', marca: null, resumo: 'gostou' }
  }

  function statementRow(videoId: string, marca: string, afirmacao: string) {
    return { video_id: videoId, marca, natureza: 'elogio', tema: 'preco', afirmacao, trecho: afirmacao }
  }

  function keysOf(items: ResearchMaterialItem[], kind: string) {
    return items.filter((item) => item.kind === kind).map((item) => item.itemKey)
  }

  it('brings each transcript with the seconds of its segments, under the video', () => {
    const items = read({
      videos: [{ video_id: 'spoken', titulo: 'Aula falada' }],
      transcricoes: [
        {
          video_id: 'spoken',
          status: 'ok',
          idioma: 'pt',
          origem: 'auto',
          texto: 'Bom dia Vamos gravar',
          segmentos: JSON.stringify([
            [0, 'Bom dia'],
            [7, 'Vamos gravar'],
          ]),
        },
        { video_id: 'mute', status: 'sem_legenda' },
      ],
    })

    expect(items.filter((item) => item.kind === 'transcript')).toEqual([
      {
        kind: 'transcript',
        itemKey: 'spoken',
        title: 'Aula falada',
        link: 'https://www.youtube.com/watch?v=spoken',
        collectedAt: null,
        data: {
          language: 'pt',
          origin: 'auto',
          segments: [
            { startSeconds: 0, text: 'Bom dia' },
            { startSeconds: 7, text: 'Vamos gravar' },
          ],
        },
      },
    ])
  })

  it('withholds the comments that name someone or are in the curated list, and their readings', () => {
    const texts = ['@[removido] concordo', 'aula @ noite', '@alguem concordo', 'o professor daquela escola']
    const { items, withheldComments } = readAll(
      {
        comentarios: texts.map((text, position) => commentRow(position + 1, text)).reverse(),
        class_comentarios: [2, 3, 4].map(commentReading),
      },
      EMPTY_RESEARCH,
      new Set([`${CLASSIFIED_VIDEO}:4`]),
    )
    const [comments] = find(items, 'comments', CLASSIFIED_VIDEO)

    expect((comments.data as ResearchComments).comments.map((comment) => comment.text)).toEqual(
      texts.slice(0, 2),
    )
    expect(withheldComments).toBe(2)
    expect(keysOf(items, 'reading').filter((key) => key.startsWith('comment:'))).toEqual([
      `comment:${CLASSIFIED_VIDEO}:2`,
    ])
  })

  it('leaves out the comment the document already quotes and keeps the fields of the others', () => {
    const { items, withheldComments } = readAll(
      {
        comentarios: [
          commentRow(1, 'ja citado'),
          commentRow(2, 'obrigado', { eh_resposta: 1, do_dono_do_canal: 1, likes: null, publicado: null }),
        ],
      },
      { ...EMPTY_RESEARCH, comments: [{ videoId: CLASSIFIED_VIDEO, quote: 'ja citado' }] },
    )

    expect(find(items, 'comments', CLASSIFIED_VIDEO)).toEqual([
      expect.objectContaining({
        link: `https://www.youtube.com/watch?v=${CLASSIFIED_VIDEO}`,
        data: {
          comments: [
            {
              position: 2,
              text: 'obrigado',
              likes: null,
              isReply: true,
              isFromChannelOwner: true,
              publishedAt: null,
            },
          ],
        },
      }),
    ])
    expect(withheldComments).toBe(0)
  })

  it('brings only the readings outside the document, one per brand of an equal statement', () => {
    const items = read({
      class_afirmacoes: [
        statementRow('official', 'tldv', 'tem plano gratis'),
        statementRow('official', 'otter', 'tem plano gratis'),
      ],
      v_r_afirmacoes_base: ['tldv', 'otter'].map((marca) => ({
        video_id: 'official',
        marca,
        natureza: 'elogio',
        afirmacao: 'tem plano gratis',
        trecho: 'tem plano gratis',
        autoria: 'oficial',
      })),
      comentarios: [commentRow(2, 'que aula boa')],
      class_comentarios: [commentReading(2)],
      v_r_comentarios_base: [{ video_id: CLASSIFIED_VIDEO, 'n': 2, sobre_o_video: 1 }],
    })
    const statements = keysOf(items, 'reading').filter((key) => key.startsWith('statement:'))
    const [reading] = find(items, 'reading', `comment:${CLASSIFIED_VIDEO}:2`)

    expect(statements).toHaveLength(2)
    expect(new Set(statements).size).toBe(2)
    expect(statements.every((key) => /^statement:official:[0-9a-f]{16}$/.test(key))).toBe(true)
    expect(detailsOf(reading)).toContainEqual({ label: 'Resumo', value: 'gostou' })
  })

  it('does not read again a comment reading that the document has', () => {
    const items = read({ class_comentarios: [commentReading(1)] })

    expect(keysOf(items, 'reading')).toEqual([])
  })

  describe('text copied from a withheld comment', () => {
    const CURATED = 'O padeiro da Esquina Azul assa melhor'
    const NAMED = '@alguem o forno da firma quebrou ontem'
    const PUBLIC = 'o fermento natural demora bastante'

    function readCopies(material: FixtureMaterial) {
      return readAll(
        {
          videos: [{ video_id: 'spoken', titulo: 'Aula falada' }],
          comentarios: [
            { video_id: 'spoken', 'n': 1, texto: CURATED },
            { video_id: 'spoken', 'n': 2, texto: NAMED },
            { video_id: 'spoken', 'n': 3, texto: PUBLIC },
          ],
          ...material,
        },
        EMPTY_RESEARCH,
        new Set(['spoken:1', 'spoken:3']),
      )
    }

    function statement(trecho: string, afirmacao = 'fala do preparo') {
      return { ...statementRow('spoken', 'otter', afirmacao), trecho }
    }

    function statementDetails(items: ResearchMaterialItem[]) {
      return items
        .filter((item) => item.kind === 'reading' && !item.itemKey.startsWith('comment:'))
        .flatMap((item) => detailsOf(item))
    }

    it.each([
      ['of the curated list', 'padeiro da esquina  azul'],
      ['that names someone', 'forno da firma quebrou'],
    ])('leaves out a statement whose excerpt is only in a comment %s', (_, excerpt) => {
      const { items, withheldCopies } = readCopies({ class_afirmacoes: [statement(excerpt)] })

      expect(statementDetails(items)).toEqual([])
      expect(withheldCopies).toBe(1)
    })

    it('leaves out a statement whose text repeats a withheld comment', () => {
      const { items, withheldCopies } = readCopies({
        class_afirmacoes: [statement('um trecho qualquer da aula', CURATED)],
      })

      expect(statementDetails(items)).toEqual([])
      expect(withheldCopies).toBe(1)
    })

    it.each([
      ['title', { videos: [{ video_id: 'spoken', titulo: PUBLIC }] }],
      ['description', { videos: [{ video_id: 'spoken', descricao: PUBLIC }] }],
      ['tags', { videos: [{ video_id: 'spoken', tags: JSON.stringify(['pão', PUBLIC]) }] }],
      ['transcript', { transcricoes: [{ video_id: 'spoken', status: 'ok', texto: PUBLIC }] }],
    ])('keeps an excerpt that is also in the %s of the video', (_, publicSource) => {
      const { items, withheldCopies } = readCopies({ ...publicSource, class_afirmacoes: [statement(PUBLIC)] })

      expect(statementDetails(items)).toContainEqual({ label: 'Trecho', value: PUBLIC })
      expect(withheldCopies).toBe(0)
    })

    it('blanks the signal excerpt and the texts that quote a withheld comment, keeping the rest', () => {
      const { items, withheldCopies } = readCopies({
        class_videos: [
          {
            video_id: 'spoken',
            base: 'transcricao',
            sinal_trecho: 'da Esquina Azul',
            resumo: `alguém disse: ${NAMED}, e saiu`,
            veredito: 'serve para quem assa pão',
          },
        ],
      })
      const [video] = find(items, 'video', 'spoken')

      expect(detailsOf(video)).toEqual(
        expect.arrayContaining([
          { label: 'Trecho do sinal', value: null },
          { label: 'Resumo', value: null },
          { label: 'Veredito', value: 'serve para quem assa pão' },
          { label: 'Base da leitura', value: 'transcricao' },
        ]),
      )
      expect(withheldCopies).toBe(2)
    })

    describe('repeated by another comment', () => {
      function readComments(texts: string[], publicTexts: FixtureMaterial = {}) {
        const read = readCopies({
          ...publicTexts,
          comentarios: texts.map((texto, position) => ({
            video_id: 'spoken',
            'n': position + 1,
            texto,
            eh_resposta: 0,
            do_dono_do_canal: 0,
          })),
        })
        const [item] = find(read.items, 'comments', 'spoken')
        const kept = item ? (item.data as ResearchComments).comments.map((comment) => comment.text) : []

        return { kept, withheldComments: read.withheldComments }
      }

      it.each([
        ['the same text with other case, accents and spaces', 'O PÃDEIRO da  esquina azul assa melhor'],
        ['the whole text inside a longer comment', `ouvi que ${CURATED.toLowerCase()}, será?`],
      ])('leaves out %s', (_, repeated) => {
        expect(readComments([CURATED, 'que aula boa', 'bom demais', repeated])).toEqual({
          kept: ['que aula boa'],
          withheldComments: 3,
        })
      })

      it.each([
        ['shares only a word', 'o padeiro explica bem'],
        ['quotes only a part', 'padeiro da Esquina Azul'],
      ])('keeps a comment that %s with the withheld one', (_, other) => {
        expect(readComments([CURATED, 'que aula boa', 'bom demais', other]).kept).toEqual(['que aula boa', other])
      })

      it('keeps a repeat of a withheld comment that is also in a public text of the video', () => {
        const transcript = { transcricoes: [{ video_id: 'spoken', status: 'ok', texto: CURATED }] }

        expect(readComments([CURATED, 'que aula boa', 'bom demais', CURATED], transcript).kept).toEqual([
          'que aula boa',
          CURATED,
        ])
      })
    })

    describe('in a column written by the classifier', () => {
      const LABELLED = '@alguem eu recomendaria, apesar da demora no atendimento'

      function readLabels(material: FixtureMaterial) {
        return readCopies({
          comentarios: [{ video_id: 'spoken', 'n': 1, texto: LABELLED }],
          transcricoes: [{ video_id: 'spoken', status: 'ok', texto: 'a aula fala do forno' }],
          ...material,
        })
      }

      function videoDetails(items: ResearchMaterialItem[]) {
        return detailsOf(find(items, 'video', 'spoken')[0])
      }

      it('keeps a verdict that is inside a word of a withheld comment', () => {
        const { items, withheldCopies } = readLabels({
          class_mencoes: [{ video_id: 'spoken', marca: 'otter', tom: 'positivo', veredito: 'recomenda' }],
        })

        expect(videoDetails(items)).toContainEqual({ label: 'Veredito', value: 'recomenda' })
        expect(withheldCopies).toBe(0)
      })

      it('keeps a statement whose short theme is also in a withheld comment', () => {
        const { items, withheldCopies } = readLabels({
          class_afirmacoes: [{ ...statement('a aula fala do forno'), tema: 'demora no atendimento' }],
        })

        expect(statementDetails(items)).toContainEqual({ label: 'Tema', value: 'demora no atendimento' })
        expect(withheldCopies).toBe(0)
      })

      it.each([
        ['keeps four', 'apesar da demora no', 'apesar da demora no', 0],
        ['blanks five', 'apesar da demora no atendimento', null, 1],
      ])('%s words in a row of a withheld comment', (_, summary, value, copied) => {
        const { items, withheldCopies } = readLabels({
          class_videos: [{ video_id: 'spoken', resumo: summary }],
        })

        expect(videoDetails(items)).toContainEqual({ label: 'Resumo', value })
        expect(withheldCopies).toBe(copied)
      })
    })

    it('carries no withheld text in any item', () => {
      const { items } = readCopies({
        class_videos: [{ video_id: 'spoken', sinal_trecho: CURATED }],
        class_afirmacoes: [statement(NAMED), statement('um trecho qualquer da aula', CURATED)],
        class_mencoes: [{ video_id: 'spoken', marca: 'otter', tom: 'neutro', veredito: NAMED }],
        class_comentarios: [
          { video_id: 'spoken', 'n': 3, natureza: 'elogio', tema: 'aula', marca: null, resumo: CURATED },
        ],
      })
      const serialized = JSON.stringify(items)

      expect(serialized).not.toContain('Esquina Azul')
      expect(serialized).not.toContain('firma quebrou')
    })
  })
})
