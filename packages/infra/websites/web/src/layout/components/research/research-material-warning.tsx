import { buildRetryLabel } from '@/layout/utils/retry-label'

type ResearchMaterialWarningProps = {
  message: string
  isRetrying: boolean
  onRetry: () => void
}

export function ResearchMaterialWarning({ message, isRetrying, onRetry }: ResearchMaterialWarningProps) {
  return (
    <div role="alert" className="text-[13.5px] text-attention">
      {message}{' '}
      <button type="button" className="font-semibold underline" onClick={onRetry}>
        {buildRetryLabel(isRetrying)}
      </button>
    </div>
  )
}
