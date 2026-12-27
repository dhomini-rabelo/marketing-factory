import { SummaryProfileRow } from '@/pages/channel/tiktok/components/chapters/summary/summary-profile-row'
import { WideTable } from '@/pages/channel/tiktok/components/shared/wide-table'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'
import type { BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'

const COLUMNS = [
  { label: 'Marca', width: 140 },
  { label: 'Seguidores', width: 90 },
  { label: 'Último post', width: 92 },
  { label: 'Em 28 dias', width: 62 },
  { label: 'Em 84 dias', width: 62 },
  { label: 'Por semana', width: 70 },
  { label: 'Mediana de views', width: 80 },
  { label: 'Vídeos de terceiros' },
  { label: 'Amostra lida', width: 100 },
]

type SummaryProfileTableProps = {
  brands: BrandReading[]
  ugc: BrandUgc[]
  showsReadPeriod: boolean
}

export function SummaryProfileTable({ brands, ugc, showsReadPeriod }: SummaryProfileTableProps) {
  const label =
    brands.length === 1 ? 'A marca no TikTok' : `As ${brands.length} marcas no TikTok`

  return (
    <div className="rounded-3 bg-card px-4 pb-1 pt-3 shadow-1">
      <WideTable label={label} columns={COLUMNS}>
        {brands.map((brand) =>
          ugc
            .filter((entry) => entry.key === brand.key)
            .map((entry) => (
              <SummaryProfileRow
                key={entry.key}
                brand={brand}
                ugc={entry}
                showsReadPeriod={showsReadPeriod}
              />
            )),
        )}
      </WideTable>
    </div>
  )
}
