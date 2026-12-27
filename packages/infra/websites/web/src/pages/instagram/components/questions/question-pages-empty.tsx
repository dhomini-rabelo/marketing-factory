type QuestionPagesEmptyProps = {
  hasPages: boolean
}

export function QuestionPagesEmpty({ hasPages }: QuestionPagesEmptyProps) {
  return (
    <p className="text-[12.5px] text-ink-2">
      {hasPages
        ? 'Nenhuma página de fora desta coleta está ligada a uma pergunta.'
        : 'Nenhuma página de fora gravada nesta coleta.'}
    </p>
  )
}
