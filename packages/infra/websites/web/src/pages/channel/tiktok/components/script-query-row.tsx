import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { buildBlockSheets } from '@/pages/channel/tiktok/utils/build-research-script'
import type { ScriptBlock, ScriptQuery } from '@/pages/channel/tiktok/utils/script-blocks'

type ScriptQueryRowProps = {
  block: ScriptBlock
  query: ScriptQuery
}

export function ScriptQueryRow({ block, query }: ScriptQueryRowProps) {
  return (
    <ExpandableRow
      label={`Modelo da consulta ${query.number} de ${block.title}`}
      actionLabel="ver modelo"
      cells={[
        <span className="text-ink-3">{query.number}</span>,
        <>
          {block.title}
          {query.where !== block.title && <span className="block text-ink-3">{query.where}</span>}
        </>,
        query.country,
        <b>{query.word}</b>,
      ]}
    >
      <p className="py-1.5">
        <b>O que abrir:</b> {block.open}. <b>País:</b> {query.country}. <b>Palavra:</b> {query.word}.{' '}
        <b>Se não vier nada:</b> {query.fallbackWord ?? '—'}.
      </p>
      <p className="pb-1.5">
        <b>O que anotar:</b> {query.note}.
      </p>
      <p className="text-[11px] font-bold uppercase text-ink-3">Modelo para preencher com as suas palavras</p>
      <pre className="mt-1 whitespace-pre-wrap rounded-1 bg-card p-2.5 font-mono text-[11.5px]">{buildBlockSheets(block)}</pre>
    </ExpandableRow>
  )
}
