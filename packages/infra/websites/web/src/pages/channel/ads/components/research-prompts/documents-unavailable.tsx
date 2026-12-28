export function DocumentsUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <p className="text-[13.5px] text-attention">
      Não foi possível ler a coleta gravada.{' '}
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Conferir de novo
      </button>
    </p>
  )
}
