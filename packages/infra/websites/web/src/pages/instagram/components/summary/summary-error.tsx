type SummaryErrorProps = {
  message: string
  onRetry: () => void
}

export function SummaryError({ message, onRetry }: SummaryErrorProps) {
  return (
    <div role="alert" className="rounded-3 bg-card p-4 text-[13.5px] shadow-1">
      <p className="font-semibold text-attention">{message}</p>
      <button type="button" className="mt-2 font-bold text-brand" onClick={onRetry}>
        Tentar de novo
      </button>
    </div>
  )
}
