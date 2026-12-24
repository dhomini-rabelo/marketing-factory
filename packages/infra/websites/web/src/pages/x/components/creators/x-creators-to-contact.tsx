import { XReason } from '@/pages/x/components/common/x-reason'
import { XCreatorToContactCard } from '@/pages/x/components/creators/x-creator-to-contact-card'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { findXCreator, X_NO_SYNTHESIS } from '@/pages/x/utils/x-creators'

const MAX_CONTACTS = 5

export function XCreatorsToContact() {
  const { round } = useXRound()
  const { synthesis } = round
  const creators = round.creators?.creators ?? []

  if (!synthesis) {
    return (
      <XCreatorsBlock title="Quem procurar primeiro">
        <p className="text-ink-2">{X_NO_SYNTHESIS}</p>
      </XCreatorsBlock>
    )
  }

  return (
    <XCreatorsBlock title="Quem procurar primeiro" isReading>
      {synthesis.creatorsToContact.length === 0 ? (
        <XReason field="creatorsToContact" />
      ) : (
        <ol
          aria-label="Criadores para procurar"
          className="grid items-start gap-3 md:grid-cols-2"
        >
          {synthesis.creatorsToContact.slice(0, MAX_CONTACTS).map((contact) => (
            <XCreatorToContactCard
              key={contact.handle}
              contact={contact}
              hasCard={Boolean(findXCreator(creators, contact.handle))}
            />
          ))}
        </ol>
      )}
      <p className="text-xs text-ink-3">O bot não procura ninguém. O contato é seu.</p>
    </XCreatorsBlock>
  )
}
