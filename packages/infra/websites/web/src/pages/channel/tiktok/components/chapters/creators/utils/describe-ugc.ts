import { TiktokAccountConfirmation, type TiktokPost } from '@/api/models/tiktok-round-data'
import {
  countAccounts,
  LeftOutCause,
  listDistinctVideos,
  type BrandUgc,
  type UgcVideo,
} from '@/pages/channel/tiktok/utils/brand-ugc'
import {
  formatCount,
  formatFollowers,
  formatNumber,
  joinNames,
} from '@/pages/channel/tiktok/utils/number-format'
import { describeDisclosure, PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'
import { VIDEO_ORIGINS, VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

export const UGC_NOT_SEARCHED = 'não coletado: nenhuma busca de marca salva'
export const BRAND_NOT_SEARCHED = 'não coletado: nenhuma busca desta marca salva'
export const UGC_READ_NOTE =
  'achados nas buscas salvas do TikTok, que não mostram todos os vídeos. Por isso cada número é "pelo menos", com certeza média.'

export const ORIGIN_PHRASES: Record<VideoOrigin, string> = {
  [VideoOrigin.BRAZIL]: 'do Brasil',
  [VideoOrigin.ABROAD]: 'do exterior',
  [VideoOrigin.UNCONFIRMED]: 'com país não confirmado',
}

const ACCOUNT_NOTES: Record<TiktokAccountConfirmation, string | null> = {
  [TiktokAccountConfirmation.CONFIRMED]: null,
  [TiktokAccountConfirmation.UNCONFIRMED]: 'conta não confirmada',
  [TiktokAccountConfirmation.NOT_FOUND]: 'conta não encontrada',
}

const PROFILE_NOT_SAVED = 'perfil não salvo'
const OWN_VIDEOS_CAVEAT = 'se a marca tiver conta, vídeos dela podem estar nesta contagem'

const LEFT_OUT_PHRASES: Record<LeftOutCause, { singular: string; plural: string }> = {
  [LeftOutCause.OWN_ACCOUNT]: {
    singular: 'da conta da própria marca',
    plural: 'da conta da própria marca',
  },
  [LeftOutCause.OTHER_BRAND]: {
    singular: 'da conta de outra marca estudada',
    plural: 'da conta de outra marca estudada',
  },
  [LeftOutCause.NOT_ABOUT]: { singular: 'não fala da marca', plural: 'não falam da marca' },
  [LeftOutCause.UNKNOWN]: {
    singular: 'em que não dá para saber',
    plural: 'em que não dá para saber',
  },
}

function describeOriginCounts(brands: BrandUgc[]): string {
  const counts = VIDEO_ORIGINS.map((origin) => ({
    phrase: ORIGIN_PHRASES[origin],
    total: listDistinctVideos(brands, origin).length,
  }))
  const firstCounted = counts.findIndex(({ total }) => total > 0)

  return joinNames(
    counts.map(({ phrase, total }, position) => {
      if (total === 0) return `nenhum achado ${phrase}`

      return position === firstCounted ? `pelo menos ${total} ${phrase}` : `${total} ${phrase}`
    }),
  )
}

function describeUnchecked(unchecked: number, total: number): string {
  if (unchecked < total) {
    const videos = formatCount(unchecked, 'vídeo não conferido', 'vídeos não conferidos')

    return `Nenhum aviso de publi visto; ${videos}.`
  }

  if (total === 1) return 'Publi não conferida no único vídeo.'

  return `Publi não conferida em nenhum dos ${formatNumber(total)} vídeos.`
}

function describeDisclosures(brands: BrandUgc[]): string {
  const videos = VIDEO_ORIGINS.flatMap((origin) => listDistinctVideos(brands, origin))
  const countStatus = (status: PaidDisclosure) =>
    videos.filter((video) => video.disclosure.status === status).length
  const declared = countStatus(PaidDisclosure.DECLARED)
  const unchecked = countStatus(PaidDisclosure.NOT_CHECKED)

  if (declared === 0) {
    return unchecked === 0
      ? 'Nenhum aviso de publi visto.'
      : describeUnchecked(unchecked, videos.length)
  }

  const partnership = `${formatCount(declared, 'declara', 'declaram')} parceria`

  if (unchecked === 0) return `${partnership}.`

  return `${partnership}; ${formatCount(unchecked, 'não conferido', 'não conferidos')}.`
}

function describeSearchedCoverage(covered: number, searched: number): string {
  if (searched === 1) return 'a única marca com busca salva'

  return `${covered} das ${searched} marcas com busca salva`
}

function describeCoveredBrands(brands: BrandUgc[]): string {
  const withVideos = brands.filter((brand) => brand.videos.length > 0)
  const searched = brands.filter((brand) => brand.searches.length > 0).length
  const covered = withVideos.filter((brand) => brand.searches.length > 0).length
  const mentioned = withVideos.length - covered
  const mentionedPhrase = formatCount(
    mentioned,
    'marca sem busca própria, citada nas buscas das outras',
    'marcas sem busca própria, citadas nas buscas das outras',
  )

  if (covered === 0) return `só sobre ${mentionedPhrase}`

  const coverage = `sobre ${describeSearchedCoverage(covered, searched)}`

  return mentioned === 0 ? coverage : `${coverage} e ${mentionedPhrase}`
}

export function describeUgcFinding(brands: BrandUgc[]): string {
  const searched = brands.filter((brand) => brand.searches.length > 0)

  if (searched.length === 0) return UGC_NOT_SEARCHED

  if (brands.every((brand) => brand.videos.length === 0)) {
    const where = searched.length === 1 ? 'de 1 marca' : `das ${searched.length} marcas`

    return `Nenhum vídeo de terceiros achado nas buscas ${where}.`
  }

  const coverage = describeCoveredBrands(brands)

  return `Achamos vídeos de terceiros ${coverage}: ${describeOriginCounts(brands)}. ${describeDisclosures(brands)}`
}

export function describeAccountWarnings({ reading, videos }: BrandUgc): string[] {
  const profile = reading?.profile
  const confirmation = profile?.confirmation ?? TiktokAccountConfirmation.UNCONFIRMED
  const note = profile ? ACCOUNT_NOTES[confirmation] : PROFILE_NOT_SAVED

  if (note === null) return []

  const mayHoldOwnVideos = !profile || confirmation === TiktokAccountConfirmation.NOT_FOUND

  return mayHoldOwnVideos && videos.length > 0 ? [note, OWN_VIDEOS_CAVEAT] : [note]
}

export function describeSearchTerms({ searches }: BrandUgc): string[] {
  return [...new Set(searches.map((search) => `"${search.term}"`))]
}

export function describeBrandTotal({ videos }: BrandUgc): string {
  const total = formatCount(videos.length, 'vídeo', 'vídeos')
  const accounts = formatCount(countAccounts(videos), 'conta', 'contas')

  return `pelo menos ${total}, de ${accounts}`
}

export function describeBrandSearches(brand: BrandUgc): string {
  if (brand.searches.length === 0) return 'sem busca própria salva'

  return `buscas: ${describeSearchTerms(brand).join(', ')}`
}

export function describeNothingFound(brand: BrandUgc): string {
  if (brand.searches.length === 0) return BRAND_NOT_SEARCHED

  return `nenhum vídeo de terceiros achado nas buscas feitas: ${joinNames(describeSearchTerms(brand))}`
}

export function describeAccount(account: string): string {
  return `@${account.replace(/^@/, '')}`
}

export function describeUgcViews({ views }: TiktokPost): string {
  return isMissing(views) ? 'visualizações: sem dado' : `${describeViews(views)} visualizações`
}

function describeCountry({ origin, post }: UgcVideo): string[] {
  if (origin.country !== null) return [origin.country]

  const unconfirmed = 'país não confirmado'

  if (isMissing(post.language)) return [unconfirmed]

  return [unconfirmed, `legenda em ${post.language.text.toLocaleLowerCase('pt-BR')} (hipótese)`]
}

export function describeUgcOrigin(video: UgcVideo, followers: string | null): string {
  const size = followers === null ? [] : [`${formatFollowers(followers)} seguidores`]

  return [...size, ...describeCountry(video), describeDisclosure(video.disclosure)].join(' · ')
}

export function writeUgcCaption({ caption, hashtags }: TiktokPost): string {
  const text = isMissing(caption) ? '' : caption
  const tags = hashtags.map((hashtag) => `#${hashtag.replace(/^#/, '')}`)

  return [text, ...tags].filter(Boolean).join(' ') || 'sem legenda'
}

export function describeLeftOutTotal({ brand, leftOut }: BrandUgc): string {
  return `${brand}: ${formatCount(leftOut.length, 'vídeo', 'vídeos')} fora da contagem`
}

export function describeLeftOutCause(cause: LeftOutCause, total: number): string {
  const { singular, plural } = LEFT_OUT_PHRASES[cause]

  return formatCount(total, singular, plural)
}
