type HotNewsErrorProps = {
  onRetry: () => void
}

export function HotNewsError({ onRetry }: HotNewsErrorProps) {
  return (
    <div role="alert">
      <p className="font-semibold text-attention">Não foi possível carregar as notícias</p>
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
