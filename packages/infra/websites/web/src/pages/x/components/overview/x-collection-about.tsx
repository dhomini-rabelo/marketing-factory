import { XMissingReason } from '@/api/models/x'
import { ChapterPart } from '@/layout/components/research/chapter-part'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XCollectionEntryDetails } from '@/pages/x/components/overview/x-collection-entry'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXCount } from '@/pages/x/utils/format-x-number'
import { summarizeXCollection } from '@/pages/x/utils/x-collection'

export function XCollectionAbout() {
  const { round } = useXRound()
  const unread = round.missing.competitors.filter((item) => !item.stages).map(({ name }) => name)
  const absent = [
    unread.length > 0 && `Ainda não lidas: ${unread.join(', ')}`,
    round.missing.category === XMissingReason.NOT_SAVED && 'Categoria: ainda não lida',
    round.missing.category === XMissingReason.PARTIAL && 'Categoria: lida só em parte',
    round.missing.creators === XMissingReason.NOT_SAVED && 'Criadores: ainda não lidos',
    round.missing.creators === XMissingReason.PARTIAL && 'Criadores: lidos só em parte',
    round.missing.synthesis && 'A síntese ainda não foi escrita',
  ].filter(Boolean)
  const { postsSeen, posts, signals, entries } = summarizeXCollection(round)
  const totals = [
    { label: 'posts vistos', value: postsSeen },
    { label: 'posts na pesquisa', value: posts },
    { label: 'sinais do público', value: signals },
    { label: 'partes já lidas', value: entries.length },
  ]

  return (
    <section aria-label="O que foi lido">
      <ChapterPart id="x-visao-lido" title="O que foi lido">
        <div className="grid gap-2 rounded-3 bg-card p-3.5 shadow-1">
          <dl className="flex flex-wrap gap-x-5 gap-y-1.5">
            {totals.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs text-ink-2">{label}</dt>
                <dd className="font-bold">{formatXCount(value)}</dd>
              </div>
            ))}
          </dl>
          {absent.length > 0 && (
            <ul aria-label="O que não foi lido" className="grid gap-1 text-[13px] text-ink-2">
              {absent.map((item) => (
                <li key={String(item)}>{item}</li>
              ))}
            </ul>
          )}
        </div>
        {entries.length > 0 && (
          <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
            <XDetails
              summary={
                <span className="font-semibold text-brand">Leitura por concorrente e o que faltou</span>
              }
            >
              <div className="-mx-3.5 -mb-2.5 border-t border-line">
                {entries.map((entry) => (
                  <XCollectionEntryDetails key={entry.label} entry={entry} />
                ))}
              </div>
            </XDetails>
          </div>
        )}
      </ChapterPart>
    </section>
  )
}
