import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { ValueBar } from '@/pages/seo/components/seo-tab/value-bar'
import type { CreatorCount } from '@/pages/youtube/utils/creator-summary'

type CreatorCountsProps = {
  title: string
  caveat: string
  counts: CreatorCount[]
}

export function CreatorCounts({ title, caveat, counts }: CreatorCountsProps) {
  const maxChannels = Math.max(0, ...counts.map(({ channels }) => channels))

  return (
    <article data-counts={title} className="grid min-w-0 content-start gap-2 rounded-2 border border-line p-3.5">
      <header>
        <h4 className="text-[13.5px] font-bold">{title}</h4>
        <small className="text-[11.5px] text-ink-3">{caveat}</small>
      </header>
      {counts.length === 0 ? (
        <p className="text-[13px] text-ink-3">Não medido nesta pesquisa.</p>
      ) : (
        <table className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="text-[11.5px] text-ink-3">
              <th className="py-1 font-semibold">Grupo</th>
              <th className="py-1 font-semibold">Canais</th>
              <th className="py-1 text-right font-semibold">Em português</th>
            </tr>
          </thead>
          <tbody>
            {counts.map(({ label, channels, portuguese }) => (
              <tr key={label} className="border-t border-line">
                <td className="py-1 pr-2 first-letter:uppercase">{label}</td>
                <td className="w-[38%] py-1 pr-2">
                  <ValueBar value={channels} max={maxChannels} label={formatNumber(channels)} />
                </td>
                <td className="py-1 text-right tabular-nums">{formatNumber(portuguese)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  )
}
