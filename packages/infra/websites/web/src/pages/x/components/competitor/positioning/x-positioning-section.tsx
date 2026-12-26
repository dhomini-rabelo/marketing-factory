import type { XCompetitor } from '@/api/models/x'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { toXEvidence } from '@/pages/x/utils/x-proofs'
import { X_POSITIONING_LINES } from '@/pages/x/utils/x-positioning'

type XPositioningSectionProps = {
  competitor: XCompetitor
}

export function XPositioningSection({ competitor }: XPositioningSectionProps) {
  const { name, positioning, themes, limits } = competitor
  const missing = X_POSITIONING_LINES.filter(({ field }) => !positioning[field])

  return (
    <section aria-label="Posicionamento" className="grid gap-3">
      <h3 className="text-base font-bold">Posicionamento</h3>
      <p>
        <XSeal kind="reading" />
      </p>
      <div className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
        {X_POSITIONING_LINES.map(({ field, label }) => {
          const claim = positioning[field]

          return (
            claim && (
              <XDetails
                key={field}
                summary={
                  <>
                    <span className="font-bold">{label}:</span> {claim.text}
                  </>
                }
              >
                {claim.evidenceUrls.length === 0 && <XReason field="evidenceUrls" />}
                <XProofList evidence={toXEvidence(claim.evidenceUrls)} competitor={name} />
              </XDetails>
            )
          )
        })}
        {missing.length > 0 && (
          <div className="grid gap-1 px-3.5 py-2.5">
            <p className="text-ink-2">
              Sem registro: {missing.map(({ label }) => label.toLowerCase()).join(', ')}.
            </p>
            <XReason field="positioning" limits={limits} />
          </div>
        )}
      </div>
      {themes.length > 0 && (
        <div className="grid gap-1">
          <h4 className="font-bold">Temas que a conta trata</h4>
          <ul aria-label={`Temas de ${name}`} className="grid gap-1">
            {themes.map((theme) => (
              <li key={theme.name}>
                <span className="font-semibold">{theme.name}</span>
                <span className="text-ink-2"> · {theme.description}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}
