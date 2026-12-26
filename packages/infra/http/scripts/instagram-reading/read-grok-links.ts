import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { z } from 'zod'
import {
  InstagramFormat,
  InstagramHashtagStatus,
  InstagramLinkOrigin,
  InstagramPlace,
  InstagramRecordType,
} from '@domain/competitor-analysis'
import type { instagramSessionBlockSchema } from '@infra/http/routes/instagram/session-block-schema'
import { readLanguage, readTopic } from './reading-values'

const GROK_FILE = 'grok.json'
const STEP = 1
const SESSION = 1
const MISSING_PART = 'leitura do Grok'
const NOTHING_TEXTS = ['nenhum', 'nenhuma', 'nada']
const PAGE_LINE = /^(\d+)\s+(https?:\/\/\S+)/
const END_TIME = /a (\d{2}:\d{2}:\d{2}) \(.*UTC([+-])(\d{1,2})\)/

const FORMATS_BY_TYPE: Record<string, InstagramFormat> = {
  video: InstagramFormat.VIDEO,
  foto: InstagramFormat.PHOTO,
  carrossel: InstagramFormat.CAROUSEL,
}

export type SessionBlock = z.input<typeof instagramSessionBlockSchema>

type SessionRecord = NonNullable<SessionBlock['records']>[number]

type LinkRecord = Extract<SessionRecord, { type: InstagramRecordType.LINK }>

type GrokEntry = { pg: number; tema: number }

type GrokHashtag = GrokEntry & {
  hashtag: string
  idioma_da_busca: string | null
  links_declarados?: number | null
}

type GrokLink = GrokEntry & { codigo: string; link: string; n: number; tipo: string }

type GrokVideo = GrokEntry & {
  codigo: string
  hashtag: string | null
  autor: string | null
  data_texto: string | null
  idioma: string | null
  curtidas_texto: string | null
  comentarios_texto: string | null
  serve: 'sim' | 'nao' | null
  motivo: string | null
  legenda: string | null
}

type GrokTab = GrokEntry & {
  autor: string
  seguidores: number | null
  idioma: string | null
  videos_declarados?: number | null
}

type GrokItem = GrokEntry & {
  link: string
  n: number
  autor: string
  views_aba_com_login: { texto: string; valor: number | null }
}

type GrokReading = {
  hashtags: GrokHashtag[]
  links: GrokLink[]
  videos: GrokVideo[]
  abas: GrokTab[]
  itens: GrokItem[]
  nao_medido: { item: string; motivo: string }[]
  nao_entendidas: { texto: string; motivo: string }[]
  partes: Record<string, { data_da_leitura: string }>
  fechamento: {
    PAGINAS_NA_ORDEM: string
    AVISO_DO_INSTAGRAM?: string
    FALTOU?: string
    INICIO_E_FIM: string
    TOTAL_DE_REGISTROS?: string
  }
}

export type GrokLinksReading = {
  collectionStartedAt: string
  block: SessionBlock
  declaredRecordCount: number | null
  recordCount: number
  joinedVideoCount: number
  notMeasuredCount: number
  unfittedFields: Record<string, number>
}

export function readGrokLinks(folderPath: string): GrokLinksReading {
  const reading = JSON.parse(readFileSync(join(folderPath, GROK_FILE), 'utf8')) as GrokReading
  const block = buildBlock(reading)
  const declared = reading.fechamento.TOTAL_DE_REGISTROS

  return {
    collectionStartedAt: block.collectionStartedAt,
    block,
    declaredRecordCount: declared ? Number(declared) : null,
    recordCount: block.records?.length ?? 0,
    joinedVideoCount: countJoinedVideos(block),
    notMeasuredCount: block.notMeasured?.length ?? 0,
    unfittedFields: countUnfittedFields(reading),
  }
}

function countJoinedVideos(block: SessionBlock): number {
  const joined = (block.records ?? []).filter(
    (record) => record.type === InstagramRecordType.LINK && record.openedVideo,
  )

  return joined.length
}

function countUnfittedFields(reading: GrokReading): Record<string, number> {
  const counts = {
    'abas.tema': reading.abas.length,
    'abas.videos_declarados': reading.abas.filter((tab) => tab.videos_declarados != null).length,
    'hashtags.links_declarados': reading.hashtags.filter(
      (hashtag) => hashtag.links_declarados != null,
    ).length,
  }

  return Object.fromEntries(Object.entries(counts).filter(([, count]) => count > 0))
}

function buildBlock(reading: GrokReading): SessionBlock {
  const dates = Object.values(reading.partes)
    .map((part) => part.data_da_leitura)
    .sort()
  const pages = readPages(reading.fechamento.PAGINAS_NA_ORDEM)
  const records = [
    ...reading.hashtags.map(buildHashtagRecord),
    ...reading.abas.map((tab) => buildProfileRecord(reading, tab)),
    ...buildHashtagLinkRecords(reading),
    ...reading.itens.map(buildTabLinkRecord),
  ]
  const missing = readText(reading.fechamento.FALTOU)

  return {
    collectionStartedAt: dates[0],
    step: STEP,
    session: SESSION,
    readAt: readEndInstant(dates[dates.length - 1], reading.fechamento.INICIO_E_FIM),
    pages,
    records,
    notMeasured: [
      ...reading.nao_medido.map(({ item, motivo }) => ({ item, reason: motivo })),
      ...reading.nao_entendidas.map(({ texto, motivo }) => ({ item: texto, reason: motivo })),
    ],
    notice: readText(reading.fechamento.AVISO_DO_INSTAGRAM),
    missing: missing ? [{ part: MISSING_PART, reason: missing }] : [],
    recordCount: records.length,
    end: true,
  }
}

function readPages(pageList: string) {
  return pageList.split('\n').flatMap((line) => {
    const [, number, url] = PAGE_LINE.exec(line.trim()) ?? []

    return url ? [{ number: Number(number), url, place: InstagramPlace.INSTAGRAM }] : []
  })
}

function readEndInstant(date: string, startAndEnd: string): string {
  const [, time, sign, hours] = END_TIME.exec(startAndEnd) ?? []

  if (!time) {
    throw new Error(`INICIO_E_FIM sem hora final e fuso: ${startAndEnd}`)
  }

  return `${date}T${time}${sign}${hours.padStart(2, '0')}:00`
}

function readText(text: string | null | undefined): string | null {
  const trimmed = text?.trim() ?? ''
  const lowered = trimmed.toLowerCase()
  const isEmpty = trimmed === '' || lowered.startsWith('null') || NOTHING_TEXTS.includes(lowered)

  return isEmpty ? null : trimmed
}

function buildHashtagRecord(hashtag: GrokHashtag): SessionRecord {
  return {
    type: InstagramRecordType.HASHTAG,
    tag: hashtag.hashtag,
    topic: readTopic(hashtag.tema),
    language: readLanguage(hashtag.idioma_da_busca),
    status: InstagramHashtagStatus.APPROVED,
  }
}

function buildProfileRecord(reading: GrokReading, tab: GrokTab): SessionRecord {
  const profile = {
    type: InstagramRecordType.PROFILE as const,
    handle: tab.autor,
    language: readLanguage(tab.idioma),
  }

  if (tab.seguidores === null) {
    return { ...profile, notMeasured: { followers: 'o Grok não trouxe o número' } }
  }

  return {
    ...profile,
    followers: tab.seguidores,
    followersReadAt: reading.partes[String(tab.tema)].data_da_leitura,
    followersSource: readPageUrl(reading, tab.pg),
  }
}

function readPageUrl(reading: GrokReading, pageNumber: number): string {
  const page = readPages(reading.fechamento.PAGINAS_NA_ORDEM).find(
    ({ number }) => number === pageNumber,
  )

  if (!page) {
    throw new Error(`A página ${pageNumber} não está em PAGINAS_NA_ORDEM`)
  }

  return page.url
}

function buildHashtagLinkRecords(reading: GrokReading): LinkRecord[] {
  const videosByLink = new Map(reading.videos.map((video) => [findGridLink(reading, video), video]))

  return reading.links.map((link) => {
    const video = videosByLink.get(link)
    const record: LinkRecord = {
      type: InstagramRecordType.LINK,
      origin: InstagramLinkOrigin.HASHTAG,
      source: readHashtagOfPage(reading, link.pg),
      position: link.n,
      format: readFormat(link.tipo),
      link: link.link,
    }

    return video ? { ...record, openedVideo: buildOpenedVideo(video) } : record
  })
}

function findGridLink(reading: GrokReading, video: GrokVideo): GrokLink {
  const candidates = reading.links.filter((link) => link.codigo === video.codigo)
  const sameHashtag = candidates.find(
    (link) => readHashtagOfPage(reading, link.pg) === video.hashtag?.toLowerCase(),
  )
  const gridLink = sameHashtag ?? candidates[0]

  if (!gridLink) {
    throw new Error(`O vídeo aberto ${video.codigo} não está em nenhuma grade lida`)
  }

  return gridLink
}

function readHashtagOfPage(reading: GrokReading, pageNumber: number): string {
  const hashtag = reading.hashtags.find(({ pg }) => pg === pageNumber)

  if (!hashtag) {
    throw new Error(`A página ${pageNumber} não é de nenhuma hashtag`)
  }

  return hashtag.hashtag
}

function readFormat(type: string): InstagramFormat {
  const format = FORMATS_BY_TYPE[type]

  if (!format) {
    throw new Error(`Tipo de publicação desconhecido: ${type}`)
  }

  return format
}

function buildOpenedVideo(video: GrokVideo): LinkRecord['openedVideo'] {
  return {
    author: video.autor,
    publishedAtText: readText(video.data_texto),
    language: readLanguage(video.idioma),
    likesText: readText(video.curtidas_texto),
    commentsText: readText(video.comentarios_texto),
    matchesTopic: video.serve === null ? null : video.serve === 'sim',
    reason: readText(video.motivo),
    caption: readText(video.legenda),
  }
}

function buildTabLinkRecord(item: GrokItem): LinkRecord {
  const { texto, valor } = item.views_aba_com_login

  return {
    type: InstagramRecordType.LINK,
    origin: InstagramLinkOrigin.VIDEO_TAB,
    source: item.autor,
    position: item.n,
    format: InstagramFormat.VIDEO,
    link: item.link,
    videoTabViews: valor,
    videoTabViewsReason: valor === null ? `o Grok não trouxe o número: ${texto}` : null,
  }
}
