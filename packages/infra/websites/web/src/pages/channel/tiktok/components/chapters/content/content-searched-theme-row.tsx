import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { ItemQuote } from '@/pages/channel/tiktok/components/shared/item-quote'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import { describeCount } from '@/pages/channel/tiktok/utils/describe-count'
import { describeMissing, isMissing } from '@/pages/channel/tiktok/utils/round-values'
import type { SearchedTheme } from '@/pages/channel/tiktok/utils/searched-themes'

type ContentSearchedThemeRowProps = {
  searched: SearchedTheme
  total: number
  exampleIndex: number
}

export function ContentSearchedThemeRow({ searched, total, exampleIndex }: ContentSearchedThemeRowProps) {
  const { theme, match } = searched
  const { lowSupply } = theme

  return (
    <tr className="border-t border-line align-top">
      <td className="py-1.5 pr-2">
        <p className="font-bold">{theme.term}</p>
        <div className="pt-0.5">
          <EvidenceView evidence={theme.evidence} />
        </div>
      </td>
      <td className="py-1.5 pr-2">
        <ValueText value={theme.popularity} />
      </td>
      <td className="py-1.5 pr-2 text-[11.5px] font-semibold">
        {isMissing(lowSupply) ? (
          <span className="italic text-attention">{describeMissing(lowSupply)}</span>
        ) : (
          lowSupply ? 'muita busca, poucos vídeos' : 'a ferramenta não indicou'
        )}
      </td>
      <td className="py-1.5">
        {match ? (
          <div className="grid grid-cols-[200px_minmax(0,1fr)] gap-3 md:max-xl:grid-cols-1 md:max-xl:gap-1">
            <p className="text-[11.5px] text-ink-2">
              <b className="block text-[12.5px] text-ink">{match.label}</b>
              {describeCount(match, total)}
            </p>
            <ItemQuote item={match.items[exampleIndex % match.items.length]} />
          </div>
        ) : (
          <p className="text-[12px] italic text-attention">
            {total === 0
              ? 'sem dado: nada anotado neste mercado'
              : 'buscado, mas não apareceu nos anúncios e vídeos anotados'}
          </p>
        )}
      </td>
    </tr>
  )
}
