import { FindingKind } from '@/api/models/channel-analysis'
import type { Representative } from '@/api/models/linkedin-competitor'
import { cn } from '@/layout/utils/styles'
import { averageReactions, summarizeFormats } from '@/pages/channel/linkedin/utils/calculos-pessoas'

type RepresentativeReadingProps = {
  representative: Representative
}

export function RepresentativeReading({ representative }: RepresentativeReadingProps) {
  const { reading } = representative
  if (!reading) return null
  const isFact = reading.kind === FindingKind.FACT
  const average = averageReactions(representative.posts)

  return (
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
        <span className="text-[12px] text-ink-3">
          leitura do tipo de post · {summarizeFormats(representative.posts)}
          {average !== null && ` · média de ${average.toLocaleString('pt-BR')} reações`}
        </span>
      </div>
      <p className="text-[13px] leading-relaxed">{reading.text}</p>
      {reading.url && (
        <a href={reading.url} target="_blank" rel="noopener noreferrer" className="w-fit text-[12.5px] font-semibold text-brand">
          ver o post
        </a>
      )}
    </div>
  )
}
