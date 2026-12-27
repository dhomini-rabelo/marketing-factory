import { countAccounts, type BrandUgc } from '@/pages/channel/tiktok/utils/brand-ugc'
import { pluralize } from '@/pages/channel/tiktok/utils/describe-count'
import { formatNumber } from '@/pages/channel/tiktok/utils/number-format'

export function SummaryUgcCell({ ugc }: { ugc: BrandUgc }) {
  const { videos, searches } = ugc
  const isSearched = searches.length > 0

  if (videos.length === 0) {
    return <td className="py-2 pr-2">{isSearched ? 'nenhum achado' : 'não coletado'}</td>
  }

  return (
    <td className="py-2 pr-2">
      pelo menos {formatNumber(videos.length)}
      <span className="block text-[11.5px] text-ink-3">
        de {pluralize(countAccounts(videos), 'conta')}
      </span>
      {!isSearched && (
        <span className="block text-[11.5px] leading-tight text-ink-3">
          achados nas buscas de outras marcas
        </span>
      )}
    </td>
  )
}
