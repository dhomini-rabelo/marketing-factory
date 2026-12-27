type PostDetailErrorProps = {
  onRetry: () => void
}

export function PostDetailError({ onRetry }: PostDetailErrorProps) {
  return (
    <div role="alert" className="pb-3 text-[12.5px]">
      <p className="font-semibold text-attention">Não foi possível carregar o post.</p>
      <button
        type="button"
        className="mt-2 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
        onClick={onRetry}
      >
        Tentar de novo
      </button>
    </div>
  )
}
