import { XDisabledCopyButton } from '@/pages/x/components/header/x-disabled-copy-button'
import { XListFailure } from '@/pages/x/components/header/x-list-failure'
import { XEmptySteps } from '@/pages/x/components/states/x-empty-steps'

type XEmptyPendingProps = {
  isFailed: boolean
  onRetry: () => void
}

export function XEmptyPending({ isFailed, onRetry }: XEmptyPendingProps) {
  return (
    <div className="grid gap-3 rounded-3 bg-card p-5 shadow-1">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <XEmptySteps />
        <div className="w-full sm:w-60 [&>button]:w-full">
          <XDisabledCopyButton label="Copiar prompt" />
        </div>
      </div>
      {isFailed && <XListFailure onRetry={onRetry} />}
    </div>
  )
}
