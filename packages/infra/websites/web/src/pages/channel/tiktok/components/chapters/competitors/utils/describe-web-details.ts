import type { TiktokRoundDetails } from '@/api/models/tiktok'
import { listRepeatedCriticisms } from '@/pages/channel/tiktok/components/chapters/competitors/utils/list-repeated-criticisms'
import { describeWebAbsence, NO_PAGE_OPENED } from '@/pages/channel/tiktok/utils/describe-web-absence'
import { formatCount, joinNames } from '@/pages/channel/tiktok/utils/number-format'

export function describeWebDetails(round: Pick<TiktokRoundDetails, 'data'>): string {
  const study = round.data.competitors
  const sheetsTotal = study.sheets.length
  const criticismsTotal = listRepeatedCriticisms(study.criticisms).length
  const parts = [
    'o que a web conta',
    ...(sheetsTotal > 0 ? [formatCount(sheetsTotal, 'ficha', 'fichas')] : []),
    'mapa de promessas',
    'Brasil',
    ...(criticismsTotal > 0
      ? [formatCount(criticismsTotal, 'queixa repetida', 'queixas repetidas')]
      : []),
    'anúncios na Europa',
  ]
  const summary = `Fora do TikTok: ${joinNames(parts)}`
  const studyLists = [
    study.sheets,
    study.onTikTok,
    study.ads,
    study.promises,
    study.brazil,
    study.criticisms,
  ]
  const isUncollected =
    describeWebAbsence(round) === NO_PAGE_OPENED && studyLists.every((list) => list.length === 0)

  return isUncollected ? `${summary}; ${NO_PAGE_OPENED}` : summary
}
