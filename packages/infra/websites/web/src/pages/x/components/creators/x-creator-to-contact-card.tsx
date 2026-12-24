import type { XCreatorToContact } from '@/api/models/x-round-document'
import { XDetails } from '@/pages/x/components/common/x-details'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { buildXCreatorFocusKey } from '@/pages/x/utils/x-creators'
import { X_CREATORS_TAB } from '@/pages/x/utils/x-tab'

type XCreatorToContactCardProps = {
  contact: XCreatorToContact
  hasCard: boolean
}

export function XCreatorToContactCard({ contact, hasCard }: XCreatorToContactCardProps) {
  const { goTo } = useXNavigation()
  const { handle, reason, approach, caution } = contact

  return (
    <li className="rounded-2 bg-card shadow-1 [overflow-wrap:anywhere]">
      <div className="grid gap-1.5 px-3.5 py-3">
        <p className="font-bold">@{handle}</p>
        <p>{reason}</p>
        {caution && <p className="text-ink-2">Cuidado: {caution}</p>}
      </div>
      <XDetails summary="Como abordar">
        <p>{approach}</p>
        {hasCard && (
          <button
            type="button"
            className="justify-self-start font-semibold text-brand underline"
            onClick={() => goTo(X_CREATORS_TAB, buildXCreatorFocusKey(handle))}
          >
            Ver o cartão de @{handle}
          </button>
        )}
      </XDetails>
    </li>
  )
}
