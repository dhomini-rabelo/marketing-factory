import { SAVED_PROFILE_LIMIT } from '@/pages/channel/tiktok/components/chapters/creators/utils/list-paced-creators'
import {
  TiktokBrandMentionAnswer,
  type TiktokHypothesis,
  type TiktokMissing,
} from '@/api/models/tiktok-round-data'
import { describeUgcViews } from '@/pages/channel/tiktok/utils/post-views'
import { quoteOpening } from '@/pages/channel/tiktok/utils/quote-opening'
import type { MeasuredProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import type { CreatorReading, CreatorVideo } from '@/pages/channel/tiktok/utils/creator-readings'
import { countCreatorTypes } from '@/pages/channel/tiktok/utils/creator-types'
import {
  describePeriod,
  describeUnmeasured,
  describeUnreadWindow,
} from '@/pages/channel/tiktok/utils/describe-readings'
import {
  formatCount,
  formatDay,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import { PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { isMissing, readListed } from '@/pages/channel/tiktok/utils/round-values'
import type { PostWindow } from '@/pages/channel/tiktok/utils/posting-rhythm'
import {
  ORIGIN_PHRASES,
  VIDEO_ORIGIN_LABELS,
  VIDEO_ORIGINS,
  VideoOrigin,
} from '@/pages/channel/tiktok/utils/video-origin'

const NO_CREATORS = 'não coletado: nenhum perfil de criador salvo'
const ONLY_EXAMPLES = 'Nenhum criador achado: as contas da lista são exemplo.'
const EMPTY_GROUPS: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'nenhum criador do Brasil com perfil salvo ou vídeo sobre as marcas',
  [VideoOrigin.ABROAD]: 'nenhum criador do exterior com perfil salvo ou vídeo sobre as marcas',
  [VideoOrigin.UNCONFIRMED]: 'nenhum criador com país por confirmar',
}
const PLURAL_POSTS_FROM = 2
const WEEKS_READ = 12
const DISCLOSURE_COUNT_PHRASES = [
  [PaidDisclosure.DECLARED, 'declarada'],
  [PaidDisclosure.NOT_SEEN, 'sem aviso visto'],
  [PaidDisclosure.NOT_CHECKED, 'não conferida'],
] as const

type RankedCreator = { account: string; postsPerWeek: number; weeksWithPost: number }
type TypeLine = { text: string; isExample: boolean }

function describeUnknownPace(total: number): string {
  const found = total === 1 ? 'do único criador achado' : `de nenhum dos ${total} criadores achados`

  return `Ainda não sabemos o ritmo ${found}.`
}

function describeSavedProfiles(saved: CreatorReading[]): string {
  const counts = VIDEO_ORIGINS.map((origin) => {
    const total = saved.filter((creator) => creator.origin.origin === origin).length

    return `${total === 0 ? 'nenhum' : formatNumber(total)} ${ORIGIN_PHRASES[origin]}`
  })

  return `Perfis salvos: ${joinNames(counts)}.`
}

function listRanked(saved: CreatorReading[]): RankedCreator[] {
  return saved.flatMap(({ account, measured }) => {
    const { postsPerWeek = null, weeksWithPost = null } = measured?.rhythm ?? {}

    if (postsPerWeek === null || weeksWithPost === null) return []

    return [{ account, postsPerWeek, weeksWithPost }]
  })
}

function describeFastest({ account, postsPerWeek, weeksWithPost }: RankedCreator): string {
  const isPlural = Number(postsPerWeek.toFixed(1)) >= PLURAL_POSTS_FROM
  const unit = isPlural ? 'posts' : 'post'
  const pace = `${formatNumber(postsPerWeek)} ${unit} por semana`

  return `quem mais publica é @${account}, ${pace}, com post em ${weeksWithPost} das últimas ${WEEKS_READ} semanas.`
}

function describeBase(read: number, left: number): string {
  const profiles = read === 0 ? 'nenhum perfil lido' : formatCount(read, 'perfil lido', 'perfis lidos')
  const out = left === 0 ? 'nenhum' : formatNumber(left)

  return `${profiles} por 84 dias inteiros, ${out} fora`
}

function describeTopPace(ranked: RankedCreator[]): string {
  if (ranked.length === 0) return 'sem destaque.'

  const [fastest] = [...ranked].sort((left, right) => right.postsPerWeek - left.postsPerWeek)

  if (fastest.postsPerWeek > 0) return describeFastest(fastest)

  const nobody = ranked.length === 1 ? 'o perfil lido não' : 'nenhum dos perfis lidos'

  return `${nobody} publicou nesses 84 dias.`
}

export function describePaceFinding(creators: CreatorReading[]): string {
  if (creators.length === 0) return NO_CREATORS

  const found = creators.filter((creator) => !creator.isExampleOnly)

  if (found.length === 0) return ONLY_EXAMPLES

  const saved = found.filter((creator) => creator.measured !== null)

  return saved.length === 0 ? describeUnknownPace(found.length) : describeSavedProfiles(saved)
}

export function describePaceHighlights(creators: CreatorReading[]): string[] {
  return VIDEO_ORIGINS.flatMap((origin) => {
    const saved = creators.filter(
      (creator) => creator.measured !== null && creator.origin.origin === origin,
    )

    if (saved.length === 0) return []

    const ranked = listRanked(saved)
    const base = describeBase(ranked.length, saved.length - ranked.length)

    return [`${VIDEO_ORIGIN_LABELS[origin]} (${base}): ${describeTopPace(ranked)}`]
  })
}

export function describeEmptyGroup(origin: VideoOrigin, found: CreatorReading[]): string {
  const wasCut = found.some((creator) => creator.origin.origin === origin)

  return wasCut ? 'os perfis salvos deste grupo não couberam na tabela' : EMPTY_GROUPS[origin]
}

export function describeSearchOnly(
  accounts: { key: string; isCategoryOnly: boolean }[],
  found: CreatorReading[],
): string | null {
  const rows = found.filter((creator) => creator.origin.origin === VideoOrigin.BRAZIL)
  const missing = accounts.filter(({ key }) => !rows.some((creator) => creator.key === key))

  if (missing.length === 0) return null

  const isSingle = missing.length === 1
  const others = isSingle ? 'o outro' : 'os demais'
  const all = isSingle ? 'o achado' : 'os achados'
  const subject = rows.length === 0 ? all : others
  const appeared = isSingle ? 'apareceu' : 'apareceram'

  if (missing.every(({ isCategoryOnly }) => isCategoryOnly)) {
    return `${subject} só ${appeared} nas buscas da categoria, em Conteúdo`
  }

  return `${subject} ${appeared} nas buscas, sem vídeo sobre as marcas`
}

export function describeBrazilCreators(found: { total: number; terms: string[] } | null): string {
  if (found === null) return 'Criadores do Brasil: não coletado, nenhuma busca do TikTok salva.'
  if (found.total === 0) return 'Nenhum criador do Brasil com país confirmado nas buscas salvas.'

  const prefix = found.terms.length === 1 ? 'com o termo' : 'com os termos'
  const terms = joinNames(found.terms.map((term) => `"${term}"`))

  return `Criadores do Brasil achados: pelo menos ${formatNumber(found.total)}, ${prefix} ${terms}.`
}

export function describeCreatorTypes(creators: CreatorReading[]): TypeLine[] {
  const found = creators.filter((creator) => !creator.isExampleOnly)
  const typed = creators.flatMap(({ note, isExampleNote }) =>
    note?.type ? [{ note, isExampleNote }] : [],
  )
  const real = typed.filter((entry) => !entry.isExampleNote).map((entry) => entry.note)
  const invented = typed.filter((entry) => entry.isExampleNote).map((entry) => entry.note)
  const total = formatCount(found.length, 'criador', 'criadores')
  const untyped = found.filter((creator) => !creator.note?.type).length
  const counted = countCreatorTypes(real).map(({ type, count }) => `${type}: ${count} de ${total}`)

  if (real.length === 0 && invented.length > 0) {
    counted.push('nenhum tipo contado: os anotados são exemplo')
  }

  if (untyped > 0) {
    counted.push(formatCount(untyped, 'criador sem tipo anotado', 'criadores sem tipo anotado'))
  }

  return [
    ...counted.map((text) => ({ text, isExample: false })),
    ...countCreatorTypes(invented).map(({ type }) => ({
      text: `${type}, fora da contagem`,
      isExample: true,
    })),
  ]
}

export function describeCutNote(creators: CreatorReading[]): string | null {
  const savedTotal = creators.filter((creator) => creator.measured !== null).length

  if (savedTotal <= SAVED_PROFILE_LIMIT) return null

  return `Aqui entram ${SAVED_PROFILE_LIMIT} dos ${savedTotal} perfis salvos, os do Brasil primeiro.`
}

export function describeLeadVideo(video: CreatorVideo | null, hasSearches = true): string {
  if (video === null) {
    return hasSearches ? 'nenhum vídeo achado nas buscas' : 'não coletado: nenhuma busca salva'
  }

  if (video.brands.length > 0) return `vídeo sobre ${joinNames(video.brands)}`
  if (video.terms.length > 0) return `vídeo da busca "${video.terms[0]}"`

  return 'vídeo visto por dentro'
}

export function describeCreatorDisclosures(videos: CreatorVideo[]): string {
  if (videos.length === 0) return 'sem vídeo para conferir'

  const total = formatCount(videos.length, 'vídeo achado', 'vídeos achados')

  return DISCLOSURE_COUNT_PHRASES.map(([status, phrase]) => ({
    phrase,
    count: videos.filter((video) => video.disclosure.status === status).length,
  }))
    .filter(({ count }) => count > 0)
    .map(({ phrase, count }, index) =>
      index === 0 ? `${phrase} em ${count} de ${total}` : `${phrase} em ${count}`,
    )
    .join('; ')
}

export function describeCreatorPlace({ origin, note }: CreatorReading): string {
  return `${origin.country ?? 'país não confirmado'} · ${note?.type || 'tipo não anotado'}`
}

export function describeWindowCounts({ reading, rhythm }: MeasuredProfile): string {
  const unread = describeUnreadWindow(reading)

  return `28 dias: ${rhythm.last28Days.count ?? unread} · 84 dias: ${rhythm.last84Days.count ?? unread}`
}

export function describeReason({ note, isExampleNote }: CreatorReading): string {
  if (!note?.reason) return 'motivo não anotado'

  return isExampleNote ? note.reason : `${note.reason} (hipótese)`
}

export function describeCreatorBrands({ brands, posts }: CreatorReading): string {
  if (brands.length > 0) return joinNames(brands)
  if (posts.length === 0) return 'nenhum vídeo lido'

  const classified = posts.filter((post) => post.brandMentions?.length)

  if (classified.length === 0) return 'marcas não classificadas nos vídeos lidos'

  const isUnknown = classified.some((post) =>
    post.brandMentions?.some(({ about }) => about === TiktokBrandMentionAnswer.UNKNOWN),
  )

  if (isUnknown) return 'não deu para saber'
  if (classified.length === posts.length) return 'nenhuma nos vídeos lidos'

  const total = formatCount(classified.length, 'vídeo classificado', 'vídeos classificados')

  return `nenhuma em ${total}, de ${posts.length} lidos`
}

function describeClassification(value: TiktokHypothesis | TiktokMissing, label: string): string {
  return isMissing(value) ? `${label} não classificado` : `${label}: ${value.text} (hipótese)`
}

export function describeLeadSheet(video: CreatorVideo | null, hasSearches: boolean): string {
  if (video === null) return describeLeadVideo(video, hasSearches)

  const { day, post } = video
  const theme = describeClassification(post.theme, 'tema')
  const format = describeClassification(post.format, 'formato')

  return [formatDay(day), describeUgcViews(post), theme, format].join(' · ')
}

export function describeToneAndOpening(video: CreatorVideo | null): string {
  const inside = video?.inside

  if (!inside) return 'vídeo não visto por dentro'

  return `${readListed(inside.sheet.tone)} · ${quoteOpening(inside.opening)}`
}

export function describeProfileRead(creator: CreatorReading): string {
  if (creator.measured === null) return describeUnmeasured(creator)

  const { reading, rhythm } = creator.measured
  const describeWindow = (window: PostWindow) =>
    window.count === null ? describeUnreadWindow(reading) : describePeriod(window)

  return [
    `lido em ${formatDay(reading.readDay)}`,
    `28 dias: ${describeWindow(rhythm.last28Days)}`,
    `84 dias: ${describeWindow(rhythm.last84Days)}`,
    formatCount(reading.posts.length, 'vídeo lido', 'vídeos lidos'),
  ].join(' · ')
}
