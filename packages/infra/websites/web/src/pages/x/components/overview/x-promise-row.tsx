import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { describeXAccountGap } from '@/pages/x/utils/x-account-gap'
import { toXEvidence } from '@/pages/x/utils/x-proofs'

const COLUMNS_CLASS_NAME = 'gap-x-3 gap-y-1 align-top sm:grid-cols-[1fr_2fr_1.5fr_1.5fr]'
const NO_PROOF = 'sem prova nos posts lidos'
const CLAIMS = [
  { field: 'promise', label: 'Promessa' },
  { field: 'audience', label: 'Com quem fala' },
  { field: 'proof', label: 'Como prova' },
] as const

type XPromiseRowProps = {
  name: string
}

export function XPromiseRow({ name }: XPromiseRowProps) {
  const { round } = useXRound()
  const competitor = round.competitors.find((item) => item.name === name)
  const gap = describeXAccountGap(competitor)

  if (!competitor || gap) {
    return (
      <div
        role="group"
        aria-label={name}
        className="flex flex-wrap gap-x-3 border-t border-line px-3.5 py-2.5 first:border-t-0"
      >
        <span className="font-semibold">{name}</span>
        <span className="text-ink-2">{gap}</span>
      </div>
    )
  }

  const { positioning } = competitor

  return (
    <XDetails
      summary={
        <span className={`inline-grid w-[calc(100%-1.5rem)] ${COLUMNS_CLASS_NAME}`}>
          <span className="font-semibold">{name}</span>
          {CLAIMS.map(({ field, label }) => (
            <span key={field} className={positioning[field] ? undefined : 'text-ink-2'}>
              <span className="text-xs text-ink-3 sm:sr-only">{label}: </span>
              {positioning[field]?.text ?? NO_PROOF}
            </span>
          ))}
        </span>
      }
    >
      {CLAIMS.map(({ field, label }) => {
        const claim = positioning[field]

        return (
          <div key={field} role="group" aria-label={`${label}: ${name}`} className="grid gap-1">
            <p className="text-xs font-semibold text-ink-2">{label}</p>
            {!claim && <p className="text-ink-2">{NO_PROOF}</p>}
            {claim?.evidenceUrls.length === 0 && <XReason field="evidenceUrls" />}
            {claim && (
              <XProofList evidence={toXEvidence(claim.evidenceUrls)} competitor={name} />
            )}
          </div>
        )
      })}
    </XDetails>
  )
}
