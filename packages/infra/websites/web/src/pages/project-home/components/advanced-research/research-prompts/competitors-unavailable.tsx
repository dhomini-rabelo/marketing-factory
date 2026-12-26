export function CompetitorsUnavailable({ onRetry }: { onRetry: () => void }) {
  return (
    <p className="text-[13.5px] text-attention">
      Não foi possível conferir a lista de concorrentes, então os prompts ficam indisponíveis.{' '}
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Conferir de novo
      </button>
    </p>
  )
}
