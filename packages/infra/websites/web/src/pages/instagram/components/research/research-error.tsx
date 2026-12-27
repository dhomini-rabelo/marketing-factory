type ResearchErrorProps = {
  onRetry: () => void
}

export function ResearchError({ onRetry }: ResearchErrorProps) {
  return (
    <div role="alert">
      <p className="font-semibold text-attention">Não foi possível carregar a pesquisa.</p>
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
