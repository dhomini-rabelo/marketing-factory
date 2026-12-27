type RoundErrorProps = {
  message: string
  onRetry: () => void
}

export function RoundError({ message, onRetry }: RoundErrorProps) {
  return (
    <div role="alert" className="grid justify-items-start gap-3">
      <p className="font-semibold text-attention">{message}</p>
      <button type="button" className="rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1" onClick={onRetry}>
        Tentar de novo
      </button>
    </div>
  )
}
