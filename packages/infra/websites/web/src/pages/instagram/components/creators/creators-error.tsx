type CreatorsErrorProps = {
  onRetry: () => void
}

export function CreatorsError({ onRetry }: CreatorsErrorProps) {
  return (
    <div role="alert" className="w-full min-w-0">
      <p className="font-semibold text-attention">Não foi possível carregar os criadores.</p>
      <button
        type="button"
        className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
        onClick={onRetry}
      >
        Tentar de novo
      </button>
    </div>
  )
}
