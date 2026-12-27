import type { TiktokCompetitorsStudy } from '@/api/models/tiktok-round-data'
import { listRepeatedCriticisms } from '@/pages/channel/tiktok/components/chapters/competitors/utils/list-repeated-criticisms'
import { formatCount } from '@/pages/channel/tiktok/utils/number-format'

export function describeWebDetails(study: TiktokCompetitorsStudy): string {
  const sheets = formatCount(study.sheets.length, 'ficha', 'fichas')
  const criticisms = formatCount(
    listRepeatedCriticisms(study.criticisms).length,
    'queixa repetida',
    'queixas repetidas',
  )

  return `Fora do TikTok: o que a web conta, ${sheets}, mapa de promessas, Brasil, ${criticisms} e anúncios na Europa`
}
