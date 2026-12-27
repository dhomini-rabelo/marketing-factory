import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { buildBlockSheets } from '@/pages/channel/tiktok/utils/build-research-script'
import type { ResearchScript, ScriptBlock, ScriptQuery } from '@/pages/channel/tiktok/utils/script-blocks'

type ScriptQueryRowProps = {
  block: ScriptBlock
  script: ResearchScript
  query: ScriptQuery
}

export function ScriptQueryRow({ block, script, query }: ScriptQueryRowProps) {
  const isItemScript = script.queryLabel === 'item'

  return (
    <ExpandableRow
      label={`Modelo ${isItemScript ? 'do' : 'da'} ${script.queryLabel} ${query.number} de ${block.title}`}
      actionLabel="ver modelo"
      cells={[
        <span className="text-ink-3">{query.number}</span>,
        <>
          {block.title}
          {query.where !== block.title && <span className="block break-all text-ink-3">{query.where}</span>}
        </>,
        query.country,
        <b>{query.word}</b>,
      ]}
    >
      <p className="py-1.5">
        <b>O que abrir:</b> <span className="break-all">{isItemScript ? query.where : block.open}</span>. <b>País:</b> {query.country}. <b>Palavra:</b> {query.word}.{' '}
        <b>Se não vier nada:</b> {query.fallbackWord ?? '—'}.
      </p>
      <p className="pb-1.5">
        <b>{block.noteLabel}:</b> {query.note}.
      </p>
      <p className="text-[11px] font-bold uppercase text-ink-3">Modelo para preencher com as suas palavras</p>
      <pre className="mt-1 whitespace-pre-wrap rounded-1 bg-card p-2.5 font-mono text-[11.5px]">{buildBlockSheets(block, script)}</pre>
    </ExpandableRow>
  )
}
