import { X_LOAD_FAILED } from '@/pages/x/utils/format-x-number'

type XListFailureProps = {
  onRetry: () => void
}

export function XListFailure({ onRetry }: XListFailureProps) {
  return (
    <div role="alert" className="mt-1 text-xs">
      <p className="font-semibold text-attention">Lista de concorrentes: {X_LOAD_FAILED}</p>
      <button type="button" className="underline" onClick={onRetry}>
        Tentar de novo
      </button>
    </div>
  )
}
