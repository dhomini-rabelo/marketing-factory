type CollectionStepsErrorProps = {
  onRetry: () => void
}

export function CollectionStepsError({ onRetry }: CollectionStepsErrorProps) {
  return (
    <div role="alert" className="flex flex-wrap items-center gap-3 text-[13px]">
      <p className="font-semibold text-attention">Não foi possível carregar as etapas da coleta.</p>
      <button
        type="button"
        className="rounded-2 bg-card px-3 py-1.5 font-semibold shadow-1"
        onClick={onRetry}
      >
        Tentar de novo
      </button>
    </div>
  )
}
