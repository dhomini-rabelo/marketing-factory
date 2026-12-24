import type { XAvoidItem } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { XProofList } from '@/pages/x/components/common/x-proof-list'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'

const VISIBLE_ITEMS = 5

export function XAvoid() {
  const { round } = useXRound()

  if (!round.synthesis) {
    return null
  }

  const items: XAvoidItem[] = round.synthesis.avoid ?? []

  return (
    <XOverviewSection title="O que evitar" seal={<XSeal kind="reading" />}>
      {items.length === 0 && <XReason field="avoid" />}
      {items.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          {items.slice(0, VISIBLE_ITEMS).map((item, index) => (
            <XDetails
              key={index}
              summary={
                <span className="[overflow-wrap:anywhere]">
                  <span className="font-semibold">{item.title}</span>
                  <span className="block">{item.reason}</span>
                </span>
              }
            >
              {item.evidence.length === 0 && <XReason field="evidence" />}
              <XProofList evidence={item.evidence} />
            </XDetails>
          ))}
        </div>
      )}
    </XOverviewSection>
  )
}
