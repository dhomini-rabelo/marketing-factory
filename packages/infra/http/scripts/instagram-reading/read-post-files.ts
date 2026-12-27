import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import {
  InstagramAccountType,
  InstagramFormat,
  InstagramPublishedAtSource,
  InstagramTopicOrigin,
} from '@domain/competitor-analysis'
import type { instagramPostDeliverySchema } from '@infra/http/routes/instagram/post-delivery-schema'
import { readLanguage, readTopic } from './reading-values'

const POSTS_FOLDER = 'posts'
const QUEUE_FILE = 'fila.json'
const JSON_EXTENSION = '.json'
const COMPUTED_DATE_PREFIX = 'calculada pelo código'
const HASHTAG_ORIGIN = 'hashtag'
const CREATOR_ORIGIN = 'criador'

const FORMATS_BY_TYPE: Record<string, InstagramFormat> = {
  GraphVideo: InstagramFormat.VIDEO,
  GraphImage: InstagramFormat.PHOTO,
  GraphSidecar: InstagramFormat.CAROUSEL,
}

const FIELDS_BY_UNMEASURED_NAME: Record<string, string> = {
  conta: 'account',
  seguidores: 'facts.followers',
  visualizacoes: 'facts.publicPageViews',
  curtidas: 'facts.likes',
  comentarios: 'facts.comments',
  duracao_s: 'facts.durationSeconds',
  primeira_frase: 'facts.firstSentence',
  legenda_trecho: 'facts.caption',
  fala: 'facts.speech',
}

const READ_KEYS = [
  'codigo',
  'link',
  'tema',
  'tema_confirmado',
  'origem',
  'hashtag',
  'motivo_escolha',
  'data',
  'data_origem',
  'tipo',
  'conta',
  'conta_e_marca',
  'seguidores',
  'visualizacoes',
  'curtidas',
  'comentarios',
  'duracao_s',
  'primeira_frase',
  'legenda_trecho',
  'fala',
  'pede_palavra',
  'hashtags_da_legenda',
  'marcas_citadas',
  'texto_na_tela',
  'abertura',
  'estrutura',
  'final',
  'por_que_funcionou',
  'idioma_fala',
  'idioma_autor',
  'lido_em',
  'leitura_visual',
  'nao_medido',
]

type PostDelivery = z.input<typeof instagramPostDeliverySchema>

type SpokenLine = { ini: number; fim: number; texto: string }

type PostFile = {
  codigo: string
  link: string
  tema: number
  tema_confirmado: unknown
  origem: string
  hashtag?: string | null
  motivo_escolha: string
  data: string
  data_origem: string
  tipo?: string | null
  conta?: string | null
  conta_e_marca?: boolean | null
  seguidores?: number | null
  visualizacoes?: number | null
  curtidas?: number | null
  comentarios?: number | null
  duracao_s?: number | null
  primeira_frase?: string | null
  legenda_trecho?: string | null
  fala?: SpokenLine[] | null
  pede_palavra?: boolean | null
  hashtags_da_legenda?: string[] | null
  marcas_citadas?: string[] | null
  texto_na_tela?: string | null
  abertura?: string | null
  estrutura?: string | null
  final?: string | null
  por_que_funcionou?: string | null
  idioma_fala?: { idioma: string } | null
  idioma_autor?: string | null
  fora_do_acervo?: string | null
  lido_em: string
  leitura_visual?: { feita: boolean }
  nao_medido?: Record<string, string>
}

type QueueFile = { fila: { codigo: string; autor?: string | null }[] }

export type PostFilesReading = {
  posts: { code: string; body: PostDelivery }[]
  awaiting: { code: string; reason: string }[]
  unfittedFields: Record<string, number>
}

export function readPostFiles(folderPath: string): PostFilesReading {
  const files = listPostFiles(folderPath)
  const authors = readTabAuthors(folderPath)
  const reading: PostFilesReading = {
    posts: [],
    awaiting: [],
    unfittedFields: countUnfittedFields(files),
  }

  for (const file of files) {
    const reason = findWaitingReason(file)

    if (reason) {
      reading.awaiting.push({ code: file.codigo, reason })
    } else {
      reading.posts.push({ code: file.codigo, body: buildPostDelivery(file, authors) })
    }
  }

  return reading
}

export function listPostFiles(folderPath: string): PostFile[] {
  const postsPath = join(folderPath, POSTS_FOLDER)

  return readdirSync(postsPath)
    .filter((fileName) => fileName.endsWith(JSON_EXTENSION))
    .sort()
    .map((fileName) => JSON.parse(readFileSync(join(postsPath, fileName), 'utf8')) as PostFile)
}

function readTabAuthors(folderPath: string): Map<string, string> {
  const { fila } = JSON.parse(readFileSync(join(folderPath, QUEUE_FILE), 'utf8')) as QueueFile

  return new Map(fila.flatMap(({ codigo, autor }) => (autor ? [[codigo, autor]] : [])))
}

function countUnfittedFields(files: PostFile[]): Record<string, number> {
  const counts: Record<string, number> = {}

  for (const [key, value] of files.flatMap((file) => Object.entries(file))) {
    const isUnfitted = !READ_KEYS.includes(key) && value !== null

    if (isUnfitted) {
      counts[key] = (counts[key] ?? 0) + 1
    }
  }

  return counts
}

function findWaitingReason(file: PostFile): string | null {
  if (file.tema_confirmado === null) {
    return file.fora_do_acervo ?? 'tema_confirmado vazio'
  }

  if (typeof file.tema_confirmado !== 'boolean') {
    return 'tema_confirmado não é sim nem não'
  }

  return FORMATS_BY_TYPE[file.tipo ?? ''] ? null : 'sem tipo de publicação conhecido'
}

function buildPostDelivery(file: PostFile, authors: Map<string, string>): PostDelivery {
  const identity = {
    account: file.conta ?? null,
    accountType: file.conta_e_marca ? InstagramAccountType.BRAND : null,
    language: readLanguage(file.idioma_autor ?? file.idioma_fala?.idioma ?? null),
  }
  const facts = buildFacts(file)
  const claudeReading = {
    openingType: null,
    opening: file.abertura ?? null,
    structure: file.estrutura ?? null,
    whyItWorked: file.por_que_funcionou ?? null,
    comparedWith: null,
    tone: null,
    usesHumor: null,
    videoKind: null,
    productMoment: null,
    whoAppears: null,
    speechOrText: null,
    endingType: null,
    narrowSubjects: null,
  }

  return {
    link: file.link,
    readAt: file.lido_em,
    ...identity,
    publishedAt: file.data,
    publishedAtSource: file.data_origem.startsWith(COMPUTED_DATE_PREFIX)
      ? InstagramPublishedAtSource.LINK_CODE
      : InstagramPublishedAtSource.POST_PAGE,
    format: FORMATS_BY_TYPE[file.tipo ?? ''],
    topics: [buildTopic(file, authors)],
    facts,
    claudeReading,
    notMeasured: explainEmptyFields(
      {
        ...identity,
        ...prefixFields('facts', facts),
        ...prefixFields('claudeReading', claudeReading),
      },
      readReasons(file),
    ),
  }
}

function buildFacts(file: PostFile) {
  const hasCaption = typeof file.legenda_trecho === 'string'

  return {
    followers: file.seguidores ?? null,
    publicPageViews: file.visualizacoes ?? null,
    likes: file.curtidas ?? null,
    comments: file.comentarios ?? null,
    durationSeconds: file.duracao_s ?? null,
    firstSentence: file.primeira_frase ?? null,
    caption: file.legenda_trecho ?? null,
    captionHashtags: hasCaption ? (file.hashtags_da_legenda ?? null) : null,
    mentionedBrands: hasCaption ? (file.marcas_citadas ?? null) : null,
    screenText: file.texto_na_tela ?? null,
    whatHappens: null,
    ending: file.final ?? null,
    speechLanguage: file.idioma_fala?.idioma ?? null,
    speech: buildSpeech(file.fala ?? []),
    asksForWordComment: file.pede_palavra ?? null,
  }
}

function buildSpeech(lines: SpokenLine[]) {
  if (lines.length === 0) {
    return null
  }

  return lines.map(({ ini, fim, texto }) => ({ startSeconds: ini, endSeconds: fim, text: texto }))
}

function buildTopic(file: PostFile, authors: Map<string, string>) {
  return {
    topic: readTopic(file.tema),
    confirmed: file.tema_confirmado === true,
    reason: file.motivo_escolha,
    ...readTopicSource(file, authors),
  }
}

function readTopicSource(file: PostFile, authors: Map<string, string>) {
  const isFromHashtag = file.origem === HASHTAG_ORIGIN
  const isFromCreator = file.origem === CREATOR_ORIGIN
  const source = isFromHashtag ? file.hashtag : isFromCreator ? authors.get(file.codigo) : null

  if (!source) {
    throw new Error(`${file.codigo}: origem "${file.origem}" sem hashtag nem autor da aba`)
  }

  const origin = isFromHashtag ? InstagramTopicOrigin.HASHTAG : InstagramTopicOrigin.VIDEO_TAB

  return { origin, source }
}

function readReasons(file: PostFile): Record<string, string> {
  const unmeasured = file.nao_medido ?? {}
  const visualReason =
    unmeasured.quadros ??
    unmeasured.video_arquivo ??
    (file.leitura_visual?.feita
      ? 'a leitura visual não registrou este campo'
      : 'leitura visual não feita')
  const translated = Object.fromEntries(
    Object.entries(unmeasured).flatMap(([name, reason]) => {
      const field = FIELDS_BY_UNMEASURED_NAME[name]

      return field ? [[field, reason]] : []
    }),
  )
  const captionReason = translated['facts.caption'] ?? 'a página pública não trouxe a legenda'

  return {
    account: 'a página pública não trouxe',
    accountType: translated.account ?? 'a leitura não separa criador de empresa',
    language: 'sem idioma da fala nem do autor; o idioma da busca não vale',
    'facts.followers': 'a página pública não trouxe',
    'facts.publicPageViews': 'a página pública não trouxe',
    'facts.likes': 'a página pública não trouxe',
    'facts.comments': 'a página pública não trouxe',
    'facts.durationSeconds': 'a página pública não trouxe',
    'facts.firstSentence': 'a página pública não trouxe',
    'facts.caption': captionReason,
    'facts.captionHashtags': captionReason,
    'facts.mentionedBrands': captionReason,
    'facts.screenText': visualReason,
    'facts.whatHappens': 'não descrito nesta leitura',
    'facts.ending': visualReason,
    'facts.speechLanguage': translated['facts.speech'] ?? 'fala não transcrita nesta leitura',
    'facts.speech': unmeasured.video_arquivo ?? 'a leitura não registrou a fala',
    'facts.asksForWordComment': 'a leitura não anotou se o post pede uma palavra',
    'claudeReading.openingType': 'não classificado nesta leitura',
    'claudeReading.opening': visualReason,
    'claudeReading.structure': visualReason,
    'claudeReading.whyItWorked': visualReason,
    'claudeReading.comparedWith': 'não comparado nesta leitura',
    'claudeReading.tone': 'não classificado nesta leitura',
    'claudeReading.usesHumor': 'não classificado nesta leitura',
    'claudeReading.videoKind': 'não classificado nesta leitura',
    'claudeReading.productMoment': 'não classificado nesta leitura',
    'claudeReading.whoAppears': 'não classificado nesta leitura',
    'claudeReading.speechOrText': 'não classificado nesta leitura',
    'claudeReading.endingType': 'não classificado nesta leitura',
    'claudeReading.narrowSubjects': 'não classificado nesta leitura',
    ...translated,
  }
}

function prefixFields(prefix: string, fields: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(fields).map(([field, value]) => [`${prefix}.${field}`, value]),
  )
}

function explainEmptyFields(
  fields: Record<string, unknown>,
  reasons: Record<string, string>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(fields)
      .filter(([, value]) => value === null)
      .map(([field]) => [field, reasons[field]]),
  )
}
