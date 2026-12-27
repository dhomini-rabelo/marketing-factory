import { ORIGIN_PHRASES } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { SAVED_PROFILE_LIMIT } from '@/pages/channel/tiktok/components/chapters/creators/utils/list-paced-creators'
import type { CreatorReading, CreatorVideo } from '@/pages/channel/tiktok/utils/creator-readings'
import { formatCount, formatNumber, joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { VIDEO_ORIGINS } from '@/pages/channel/tiktok/utils/video-origin'

const NO_CREATORS = 'não coletado: nenhum perfil de criador salvo'
const PLURAL_POSTS_FROM = 2
const WEEKS_READ = 12
const DISCLOSURE_COUNT_PHRASES = [
  [PaidDisclosure.DECLARED, 'declarada'],
  [PaidDisclosure.NOT_SEEN, 'sem aviso visto'],
  [PaidDisclosure.NOT_CHECKED, 'não conferida'],
] as const

type RankedCreator = { account: string; postsPerWeek: number; weeksWithPost: number }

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

  return `Quem mais publica é @${account}: ${pace}, com post em ${weeksWithPost} das últimas ${WEEKS_READ} semanas.`
}

function describeTopPace(saved: CreatorReading[]): string {
  const ranked = listRanked(saved)

  if (ranked.length === 0) return 'Nenhum foi lido por 84 dias inteiros.'

  const [fastest] = [...ranked].sort((left, right) => right.postsPerWeek - left.postsPerWeek)

  if (fastest.postsPerWeek === 0) return 'Nenhum publicou nos últimos 84 dias lidos.'

  return describeFastest(fastest)
}

export function describePaceFinding(creators: CreatorReading[]): string {
  if (creators.length === 0) return NO_CREATORS

  const saved = creators.filter((creator) => creator.measured !== null)

  if (saved.length === 0) return describeUnknownPace(creators.length)

  return `${describeSavedProfiles(saved)} ${describeTopPace(saved)}`
}

export function describeCutNote(creators: CreatorReading[]): string | null {
  const savedTotal = creators.filter((creator) => creator.measured !== null).length

  if (savedTotal <= SAVED_PROFILE_LIMIT) return null

  return `Aqui entram ${SAVED_PROFILE_LIMIT} dos ${savedTotal} perfis salvos, os do Brasil primeiro.`
}

export function describeLeadVideo(video: CreatorVideo | null): string {
  if (video === null) return 'nenhum vídeo achado nas buscas'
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
