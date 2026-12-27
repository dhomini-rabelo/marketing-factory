const PILL_CLASS =
  'inline-block whitespace-nowrap rounded-full border border-line bg-card px-2 py-0.5 text-[10.5px] font-bold text-ink-2'

export function UnansweredMarks() {
  return (
    <span className="flex flex-wrap items-center gap-2">
      <span className={PILL_CLASS}>ainda sem resposta no app</span>
      <span className={PILL_CLASS}>etapa 2 · Claude Code</span>
    </span>
  )
}
