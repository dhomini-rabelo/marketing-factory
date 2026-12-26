import { FindingKind } from '@/api/models/channel-analysis'
import type { NewsletterItem } from '@/api/models/linkedin-competitor'
import { cn } from '@/layout/utils/styles'
import { NewsletterEditionsTable } from '@/pages/channel/linkedin/components/newsletter-editions-table'
import { NOT_SHOWN, formatMetric } from '@/pages/channel/linkedin/utils/calculos'

type NewsletterItemCardProps = {
  item: NewsletterItem
}

export function NewsletterItemCard({ item }: NewsletterItemCardProps) {
  const { reading } = item
  const isFact = reading?.kind === FindingKind.FACT

  return (
    <article data-newsletter={item.name} className="grid gap-2.5 rounded-2 border border-line p-3.5">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        {item.url ? (
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="text-[14px] font-bold text-brand">
            {item.name}
          </a>
        ) : (
          <h4 className="text-[14px] font-bold">{item.name}</h4>
        )}
        <span className="rounded-full border border-line px-2 py-px text-[11px] font-semibold text-ink-2">
          Frequência: {item.frequency ?? NOT_SHOWN}
        </span>
        <span className="rounded-full border border-line px-2 py-px text-[11px] font-semibold text-ink-2">
          Assinantes: {formatMetric(item.subscribers)}
        </span>
      </header>
      {reading && (
        <div className={cn('grid gap-1 rounded-2 border px-3 py-2', isFact ? 'border-line' : 'border-dashed border-[#d9b36a] bg-[#fffaf1]')}>
          <div className="flex items-center gap-2">
            <span
              className={cn(
                'rounded-full px-2.5 py-[3px] text-xs font-bold',
                isFact ? 'bg-[#dff3ec] text-support' : 'border border-dashed border-[#d9b36a] bg-[#fffaf1] text-attention',
              )}
            >
              {isFact ? 'Fato' : 'Hipótese'}
            </span>
            <span className="text-[12px] text-ink-3">assunto e ângulo da newsletter</span>
          </div>
          <p className="text-[13px] leading-relaxed">{reading.text}</p>
          {reading.url && (
            <a href={reading.url} target="_blank" rel="noopener noreferrer" className="w-fit text-[12.5px] font-semibold text-brand">
              ver a edição
            </a>
          )}
        </div>
      )}
      <NewsletterEditionsTable editions={item.editions} />
    </article>
  )
}
