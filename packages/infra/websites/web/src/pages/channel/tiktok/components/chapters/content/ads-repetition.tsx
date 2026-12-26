import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { pluralize } from '@/pages/channel/tiktok/utils/describe-count'
import { tallySheets, type Tally } from '@/pages/channel/tiktok/utils/tally-sheets'

function describeRepetition(tally: Tally): string {
  const top = tally.rows[0]?.count ?? 0

  const unknownCount = tally.unknownItems.length

  if (top < 2 && unknownCount > 0) {
    return `Em ${unknownCount} de ${pluralize(tally.total, 'anúncio')} não dá para saber o formato, sem apontar o que mais se repete`
  }

  if (top < 2) return `Nenhum formato se repete entre os ${pluralize(tally.total, 'anúncio')}`

  const tied = tally.rows.filter((row) => row.count === top).map((row) => row.label)
  const suffix = tied.length > 1 ? ' cada' : ''

  const unknownNote = unknownCount > 0 ? `; em ${unknownCount} não dá para saber` : ''

  return `Formato que mais se repete: ${tied.join(' e ')}, em ${top} de ${pluralize(tally.total, 'anúncio')}${suffix}${unknownNote}`
}

export function AdsRepetition({ ads }: { ads: AnnotatedItem[] }) {
  const tally = tallySheets(ads, 'mediaFormat')

  if (tally.isSmallSample) {
    return (
      <p className="text-[12px] font-semibold text-attention">
        amostra pequena: {pluralize(tally.total, 'anúncio')}, sem apontar o formato que mais se repete
      </p>
    )
  }

  return <p className="text-[12px]">{describeRepetition(tally)}</p>
}
