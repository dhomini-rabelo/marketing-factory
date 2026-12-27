import type { TiktokStudy } from '@/api/models/tiktok-round-data'
import { formatShortDay } from '@/pages/channel/tiktok/utils/evidence-labels'
import { isWebUrl } from '@/pages/channel/tiktok/utils/round-values'

export function FormatsStudyRow({ study }: { study: TiktokStudy }) {
  const { measured, numbers, sample, country, period, sourceName, url, sellsRelated, readAt, reused, offline } = study

  return (
    <tr className="border-t border-line align-top">
      <td className="py-1.5 pr-2 font-bold">{measured}</td>
      <td className="py-1.5 pr-2">{numbers}</td>
      <td className="py-1.5 pr-2 text-ink-2">
        {sample}; {country}; {period}
      </td>
      <td className="py-1.5 pr-2">
        {isWebUrl(url) ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
            {sourceName}
          </a>
        ) : (
          <span className="font-semibold">{sourceName}</span>
        )}
        <p className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[11px] text-ink-3">
          <span className="rounded-full bg-support-soft px-2 py-px font-bold text-support">estudo real</span>
          {offline ? (
            <span className="font-semibold text-attention">a página saiu do ar; lida em {formatShortDay(readAt)}</span>
          ) : (
            <span>lido em {formatShortDay(readAt)}</span>
          )}
          {reused && <span className="font-semibold text-attention">reaproveitado</span>}
        </p>
      </td>
      <td className="py-1.5">{sellsRelated}</td>
    </tr>
  )
}
