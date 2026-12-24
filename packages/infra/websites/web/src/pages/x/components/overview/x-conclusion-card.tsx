import type { XConclusion } from '@/api/models/x-round-document'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'

type XConclusionCardProps = {
  conclusion: XConclusion
}

export function XConclusionCard({ conclusion }: XConclusionCardProps) {
  return (
    <article
      aria-label={conclusion.title}
      className="flex min-w-0 flex-col gap-2 rounded-3 bg-card p-4 shadow-1"
    >
      <h3 className="font-bold">{conclusion.title}</h3>
      <p className="font-semibold text-brand-deep">{conclusion.support}</p>
      <div className="rounded-2 bg-code-bg p-2.5">
        <p className="text-xs font-semibold text-ink-2">Para o Cally</p>
        <p>{conclusion.forUs}</p>
      </div>
      <details className="mt-auto pt-1">
        <summary className="cursor-pointer rounded-1 text-[13px] font-semibold text-brand focus-visible:outline-2 focus-visible:outline-brand">
          Posts, sinais e limite
        </summary>
        <div className="mt-2.5 grid gap-2.5">
          {conclusion.evidence.length > 0 ? (
            <XProofList evidence={conclusion.evidence} />
          ) : (
            <XReason field="evidence" />
          )}
          <p className="text-[13px] text-ink-2">Limite: {conclusion.limit}</p>
        </div>
      </details>
    </article>
  )
}
