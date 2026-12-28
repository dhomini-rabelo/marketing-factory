import { DatabaseSync } from 'node:sqlite'

export const CURATED_CHANNEL_ID = 'UCGM7A0ps5KuZ7hZidTv26Pg'

const BRAND_KEYS = ['tldv', 'fireflies', 'otter', 'fathom', 'meetgeek', 'tactiq']

const TABLES: Record<string, string> = {
  requisicoes: 'em',
  buscas: 'id',
  sugestoes: 'idioma, termo, posicao, sugestao',
  class_videos: 'video_id, base, resumo',
  class_mencoes: 'video_id, marca, tom, veredito',
  class_afirmacoes: 'video_id, marca, natureza, tema, afirmacao, trecho',
  v_r_base:
    'video_id, titulo, canal_id, canal, views, data, idioma, tipo, marca_principal, sinal_comercial, sinal_trecho, vezes_a_mediana, autoria',
  v_r_oficiais_videos:
    'marca, video_id, titulo, views, duracao, publicado_aprox, vezes_a_mediana, fora_da_curva, curtidas_por_mil',
  v_canais_oficiais:
    'marca, url, inscritos, videos_na_lista, videos_no_sobre, videos_30d, videos_90d, videos_365d, views_mediana, views_max, duracao_mediana_s',
  v_r_criadores:
    'canal_id, canal, url, idiomas, inscritos, inscritos_conferido, videos_no_tema, views_soma, ultimo_video_coletado, tipo_criador, nicho, adequacao_cally, motivo, evidencia_url, canal_sinais_comerciais',
  v_criadores: 'canal_id, pais',
  v_canal_mediana: 'canal_id, views_mediana',
  v_busca_top5:
    'busca_id, termo, idioma, filtro, tipo, posicao, url, titulo, canal, views, ocupante, marca_oficial',
  v_r_afirmacoes_base: 'video_id, marca, natureza, grupo, idioma, afirmacao, trecho, autoria',
  v_r_comentarios_base:
    'video_id, n, marca, natureza, grupo, idioma, resumo, texto, likes, sobre_o_video',
}

const MATERIAL_TABLES: Record<string, string> = {
  class_videos: 'video_id, base, resumo, sinal_trecho, veredito',
  buscas: 'id, termo, idioma, filtro, grupo, marca, n_resultados, em',
  resultados_busca:
    'busca_id, posicao, tipo, video_id, canal_id, canal, titulo, descricao, views, duracao, publicado_aprox, verificado, inscritos',
  videos:
    'video_id, canal_id, canal, titulo, descricao, publicado, duracao, views, likes, n_comentarios, inscritos, tags, capitulos, categoria, idioma, mais_repetido, coletado_em',
  videos_do_canal: 'canal_id, posicao, video_id, titulo, views, duracao, publicado_aprox',
  canais:
    'chave, canal_id, handle, nome, verificado, inscritos, views_totais, n_videos, pais, entrou_em, links, descricao, inscritos_texto, sobre_ok, coletado_em',
  class_canais: 'canal_id, tipo_criador, nicho, adequacao_projeto, coluna_nova',
  descartes: 'video_id, titulo, motivo',
  videos_fora_do_assunto: 'video_id, motivo',
  video_temas: 'video_id, tema, oficial',
  selecao: 'tipo, chave, ordem, motivo',
  transcricoes: 'video_id, status, idioma, origem, texto, segmentos',
  comentarios: 'video_id, n, texto, likes, eh_resposta, do_dono_do_canal, publicado',
  class_comentarios: 'video_id, n, natureza, tema, marca, resumo',
}

export type FixtureMaterial = Record<string, Record<string, string | number | null>[]>

export type FixtureComment = { videoId: string; position: number; text: string; likes: number }

export type FixtureCollection = { brandKeys: string[]; channelKeys: string[]; requestedAt: string[] }

const EXAMPLE_COLLECTION: FixtureCollection = {
  brandKeys: BRAND_KEYS,
  channelKeys: BRAND_KEYS,
  requestedAt: ['2026-12-23 22:00:00', '2026-12-24 01:00:00'],
}

export function createResearchSource(
  path: string,
  comments: FixtureComment[],
  { brandKeys, channelKeys, requestedAt }: FixtureCollection = EXAMPLE_COLLECTION,
  material?: FixtureMaterial,
) {
  const [mainBrand] = brandKeys
  const database = new DatabaseSync(path)

  for (const [table, columns] of Object.entries({ ...TABLES, ...(material && MATERIAL_TABLES) })) {
    database.exec(`CREATE TABLE ${table} (${columns})`)
  }

  function insert(table: string, values: (string | number | null)[]) {
    const placeholders = values.map(() => '?').join(', ')

    database.prepare(`INSERT INTO ${table} VALUES (${placeholders})`).run(...values)
  }

  function insertRow(table: string, row: FixtureMaterial[string][number]) {
    const columns = Object.keys(row)
    const placeholders = columns.map(() => '?').join(', ')

    database
      .prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`)
      .run(...Object.values(row))
  }

  const videoId = comments[0].videoId

  for (const moment of requestedAt) {
    insert('requisicoes', [moment])
  }

  database.exec('INSERT INTO buscas (id) VALUES (1)')
  insert('sugestoes', ['pt-BR', 'gravar reuniao', 1, 'gravar reuniao no meet'])
  insertRow('class_videos', {
    video_id: videoId,
    base: 'transcricao',
    resumo: 'Aula pratica de gravacao: elogia e critica',
  })
  insert('v_r_base', [
    videoId, 'Video sem acentuacao', 'channel-1', 'Canal de exemplo', 900, '2026-05-02T10:00:00', 'pt',
    'resenha', mainBrand, 'declarado', 'patrocinio da transcricao', 1.5, 'terceiro',
  ])

  for (const brand of channelKeys) {
    insert('class_mencoes', [videoId, brand, 'positivo', 'otima opcao'])
    insert('v_r_oficiais_videos', [brand, `official-${brand}`, 'Demo', 10, '', '2026-01-01', null, 1, null])
    insert('v_canais_oficiais', [
      brand, 'https://www.youtube.com/channel/abc', 100, 1, 1, 0, 0, 1, 10, 10, 60,
    ])
  }

  insert('class_afirmacoes', [
    videoId, mainBrand, 'critica', 'outros', 'o historico e curto', 'o historico e curto',
  ])
  insert('v_r_criadores', [
    'channel-1', 'Canal de exemplo', 'https://www.youtube.com/channel/channel-1', 'pt', 500, 0, 1, 900,
    '2026-05-02', 'produtividade', 'reunioes', 3, 'audiencia propria', '', 'afiliado da ferramenta',
  ])
  insert('v_r_criadores', [
    CURATED_CHANNEL_ID, 'Canal com texto curado', `https://www.youtube.com/channel/${CURATED_CHANNEL_ID}`, 'en',
    50200, 1, 1, 100, '2026-05-02', 'produtividade', 'negocios', null, 'en, 50 mil, ativo', '', null,
  ])
  insert('v_criadores', ['channel-1', 'Brazil'])
  insert('v_canal_mediana', ['channel-1', 450])
  insert('v_busca_top5', [
    1, 'gravar reuniao', 'pt', '', 'video', 1, `https://www.youtube.com/watch?v=${videoId}`, 'Demo',
    'Canal de exemplo', 900, 'terceiro', '(sem marca)',
  ])
  insert('v_r_afirmacoes_base', [
    videoId, mainBrand, 'critica', 'outros', 'pt', 'o historico e curto', 'o historico e curto', 'terceiro',
  ])

  for (const comment of comments) {
    insert('v_r_comentarios_base', [
      comment.videoId, comment.position, mainBrand, 'pergunta', 'outros', 'pt', 'pergunta se e gratis por mes',
      comment.text, comment.likes, 0,
    ])
  }

  for (const [table, rows] of Object.entries(material ?? {})) {
    for (const row of rows) {
      insertRow(table, row)
    }
  }

  database.close()
}
