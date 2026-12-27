import {
  listRepeatedAccounts,
  listSearchAccounts,
  type AccountBrand,
  type CategorySearch,
  type CategoryVideo,
  type RepeatedAccount,
} from '@/pages/channel/tiktok/utils/category-searches'
import { UNCONFIRMED_ACCOUNT } from '@/pages/channel/tiktok/utils/describe-readings'
import { formatCount, joinNames } from '@/pages/channel/tiktok/utils/number-format'
import { groupPosts } from '@/pages/channel/tiktok/utils/post-groups'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'

const NAMED_ACCOUNTS = 3
const NAMED_FORMATS = 3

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
