import {
  TiktokAccountConfirmation,
  TiktokQueryStatus,
  type TiktokPagesStudy,
  type TiktokPost,
  type TiktokRoundData,
  type TiktokVideoSearch,
} from '@/api/models/tiktok-round-data'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount, joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { readInstantSeconds, readPostSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import { groupPosts } from '@/pages/channel/tiktok/utils/post-groups'
import { findPageReadAt } from '@/pages/channel/tiktok/utils/profile-reading'
import { describeMissing } from '@/pages/channel/tiktok/utils/round-values'

export type SearchLanguage = 'português' | 'inglês'

export type AccountBrand = { name: string; isUnconfirmed: boolean }

export type CategoryVideo = { post: TiktokPost; position: number; day: number; brand: AccountBrand | null }

export type CategorySearch = {
  item: number
  term: string
  language: SearchLanguage | null
  videos: CategoryVideo[] | null
  absence: string | null
}

export type RepeatedAccount = { account: string; brand: AccountBrand | null; searchTotal: number }

type PlannedSearch = { item: number; term: string; language: SearchLanguage }

type SearchAccount = { account: string; brand: AccountBrand | null }

const PLANNED_SEARCHES: PlannedSearch[] = [
  { item: 19, term: 'ata de reunião', language: 'português' },
  { item: 20, term: 'resumir reunião com IA', language: 'português' },
  { item: 21, term: 'transcrever reunião', language: 'português' },
  { item: 22, term: 'anotar reunião automaticamente', language: 'português' },
  { item: 23, term: 'AI meeting notes', language: 'inglês' },
  { item: 24, term: 'meeting transcription', language: 'inglês' },
]

const NAMED_ACCOUNTS = 3
const NAMED_FORMATS = 3

function isSameText(left: string, right: string): boolean {
  return left.trim().toLocaleLowerCase('pt-BR') === right.trim().toLocaleLowerCase('pt-BR')
}

function findBrand(study: TiktokPagesStudy, account: string): AccountBrand | null {
  for (const profile of study.profiles) {
    if (!('brand' in profile.owner)) continue
    if (profile.confirmation === TiktokAccountConfirmation.NOT_FOUND) continue
    if (profile.account?.toLowerCase() !== account.toLowerCase()) continue

    return {
      name: profile.owner.brand,
      isUnconfirmed: profile.confirmation === TiktokAccountConfirmation.UNCONFIRMED,
    }
  }

  return null
}

function listVideos(study: TiktokPagesStudy, search: TiktokVideoSearch): CategoryVideo[] {
  return [...new Set(search.videoIds)]
    .flatMap((videoId) => study.posts.find((post) => post.videoId === videoId) ?? [])
    .map((post, index) => ({
      post,
      position: index + 1,
      day: toBrazilDay(readPostSeconds(post.videoId)),
      brand: findBrand(study, post.account),
    }))
}

function describeNotSaved(data: TiktokRoundData, item: number): string {
  const query = data.queries.find((entry) => entry.number === item)

  if (query?.status !== TiktokQueryStatus.NOT_SEEN || !query.reason) return 'não coletado'

  return describeMissing({ missing: query.reason })
}

export function listCategorySearches(data: TiktokRoundData, study: TiktokPagesStudy): CategorySearch[] {
  const saved = study.searches.filter((search) => search.brand === null)
  const planned = PLANNED_SEARCHES.map(({ item, term, language }) => {
    const search = saved.find((entry) => entry.item === item)

    if (!search) return { item, term, language, videos: null, absence: describeNotSaved(data, item) }

    return {
      item,
      term: search.term,
      language: isSameText(search.term, term) ? language : null,
      videos: listVideos(study, search),
      absence: null,
    }
  })
  const unplanned = saved
    .filter((search) => !PLANNED_SEARCHES.some(({ item }) => item === search.item))
    .sort((left, right) => left.item - right.item)
    .map((search) => ({
      item: search.item,
      term: search.term,
      language: null,
      videos: listVideos(study, search),
      absence: null,
    }))

  return [...planned, ...unplanned]
}

export function listSearchAccounts(videos: CategoryVideo[]): SearchAccount[] {
  const accounts = new Map<string, SearchAccount>()

  for (const { post, brand } of videos) {
    const key = post.account.toLowerCase()

    if (!accounts.has(key)) accounts.set(key, { account: post.account, brand })
  }

  return [...accounts.values()]
}

export function describeBrand({ name, isUnconfirmed }: AccountBrand): string {
  return isUnconfirmed ? `${name} (${UNCONFIRMED_ACCOUNT})` : name
}

function describeMention({ account, brand }: RepeatedAccount): string {
  const name = describeAccount(account)

  if (brand === null) return name

  const note = brand.isUnconfirmed ? `, ${UNCONFIRMED_ACCOUNT}` : ''

  return `${name} (marca ${brand.name}${note})`
}

export function summarizeSearchAccounts(videos: CategoryVideo[]) {
  const accounts = listSearchAccounts(videos)
  const videoCount = formatCount(videos.length, 'vídeo', 'vídeos')
  const accountCount = formatCount(accounts.length, 'conta', 'contas')

  return { total: `${videoCount} de ${accountCount}`, firstAccounts: accounts.slice(0, NAMED_ACCOUNTS) }
}

export function summarizeSearchFormats(videos: CategoryVideo[]): string[] | null {
  const { groups, unclassifiedTotal } = groupPosts(
    videos.map((video) => video.post),
    'format',
  )

  if (groups.length === 0) return null

  const lines = groups
    .slice(0, NAMED_FORMATS)
    .map((group) => `${group.label}: ${group.posts.length} de ${videos.length}`)

  const leftOut = groups.length - lines.length

  if (leftOut > 0) lines.push(`e mais ${formatCount(leftOut, 'formato', 'formatos')}`)

  return unclassifiedTotal === 0 ? lines : [...lines, `${unclassifiedTotal} sem formato classificado`]
}

export function listRepeatedAccounts(searches: CategorySearch[]): RepeatedAccount[] {
  const totals = new Map<string, RepeatedAccount>()

  for (const { videos } of searches) {
    for (const { account, brand } of listSearchAccounts(videos ?? [])) {
      const key = account.toLowerCase()
      const total = totals.get(key) ?? { account, brand, searchTotal: 0 }

      totals.set(key, { ...total, searchTotal: total.searchTotal + 1 })
    }
  }

  return [...totals.values()]
    .filter((total) => total.searchTotal > 1)
    .sort((left, right) => right.searchTotal - left.searchTotal || left.account.localeCompare(right.account, 'pt-BR'))
}

function describeMostSeen(repeated: RepeatedAccount[], savedTotal: number): string {
  const [{ searchTotal }] = repeated
  const tied = repeated.filter((entry) => entry.searchTotal === searchTotal)
  const names = tied.slice(0, NAMED_ACCOUNTS).map(describeMention)
  const verb = tied.length === 1 ? 'é' : 'são'
  const leftOut = tied.length - names.length

  if (leftOut === 0) {
    return `Quem mais aparece ${verb} ${joinNames(names)}, em ${searchTotal} das ${savedTotal} buscas salvas.`
  }

  const everyone = joinNames([...names, `mais ${formatCount(leftOut, 'conta', 'contas')}`])

  return `Quem mais aparece ${verb} ${everyone}, em ${searchTotal} buscas cada, das ${savedTotal} salvas.`
}

export function describeSearchFinding(searches: CategorySearch[]): string {
  const saved = searches.flatMap(({ videos }) => (videos === null ? [] : [videos]))

  if (saved.length === 0) {
    return `Ainda não sabemos quem aparece na busca: nenhuma das ${searches.length} buscas foi coletada.`
  }

  if (saved.every((videos) => videos.length === 0)) {
    const where = saved.length === 1 ? 'na única busca salva' : `nas ${saved.length} buscas salvas`

    return `Nenhum vídeo achado ${where}.`
  }

  if (saved.length === 1) {
    return `Só 1 das ${searches.length} buscas foi salva; ainda não dá para ver quem se repete.`
  }

  const repeated = listRepeatedAccounts(searches)

  if (repeated.length === 0) return `Nenhuma conta aparece em mais de uma das ${saved.length} buscas salvas.`

  return describeMostSeen(repeated, saved.length)
}

export function listSearchReadDays(study: TiktokPagesStudy, searches: CategorySearch[]): number[] {
  return searches
    .filter(({ videos }) => videos !== null)
    .map(({ item }) => findPageReadAt(study.pages, item))
    .filter((readAt) => readAt !== null)
    .map((readAt) => toBrazilDay(readInstantSeconds(readAt)))
}
