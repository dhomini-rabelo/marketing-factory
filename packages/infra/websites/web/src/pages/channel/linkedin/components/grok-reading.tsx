import { FindingKind } from '@/api/models/channel-analysis'
import type { LinkedinCompetitorHttp, ReadingKey } from '@/api/models/linkedin-competitor'
import { cn } from '@/layout/utils/styles'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'

const READING_LABELS: Record<ReadingKey, string> = {
  format: 'Formato dos posts',
  topics: 'Temas',
  frequency: 'Frequência',
  tone: 'Tom e maneira de comunicar',
  cta: 'Chamada para ação',
  topPost: 'Post de maior reação',
}

const READING_ORDER: ReadingKey[] = ['format', 'topics', 'frequency', 'tone', 'cta', 'topPost']

type GrokReadingProps = {
  reading?: LinkedinCompetitorHttp['reading']
}

export function GrokReading({ reading }: GrokReadingProps) {
  return (
    <OverviewSection position={5} title="Leitura do Grok" note="as 6 respostas do relatório, cada uma com o post que a sustenta">
      {!reading ? (
        <StateMessage state="leitura-ausente" tone="neutral">
          leitura do Grok não gravada
        </StateMessage>
      ) : (
        <div className="grid grid-cols-3 gap-3 px-5 pb-5 pt-1">
          {READING_ORDER.map((key) => {
            const answer = reading[key]
            const isFact = answer.kind === FindingKind.FACT
            return (
              <article
                key={key}
                data-reading={key}
                className={cn('grid min-w-0 content-start gap-1.5 rounded-2 border p-3.5', isFact ? 'border-line' : 'border-dashed border-[#d9b36a] bg-[#fffaf1]')}
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[13px] font-bold">{READING_LABELS[key]}</h4>
                  <span
                    className={cn(
                      'rounded-full px-2.5 py-[3px] text-xs font-bold',
                      isFact ? 'bg-[#dff3ec] text-support' : 'border border-dashed border-[#d9b36a] bg-[#fffaf1] text-attention',
                    )}
                  >
                    {isFact ? 'Fato' : 'Hipótese'}
                  </span>
                </div>
                <p className="text-[13px] leading-relaxed">{answer.text}</p>
                {answer.url && (
                  <a href={answer.url} target="_blank" rel="noopener noreferrer" className="w-fit text-[12.5px] font-semibold text-brand">
                    ver o post
                  </a>
                )}
              </article>
            )
          })}
        </div>
      )}
    </OverviewSection>
  )
}
