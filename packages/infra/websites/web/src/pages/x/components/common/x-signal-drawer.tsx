import { XDrawer } from '@/pages/x/components/common/x-drawer'
import { XSignalCard } from '@/pages/x/components/common/x-signal-card'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { normalizeXTopic } from '@/pages/x/utils/x-topics'

type XSignalDrawerProps = {
  topic: string
  competitorName?: string
  onClose: () => void
}

export function XSignalDrawer({ topic, competitorName, onClose }: XSignalDrawerProps) {
  const { round } = useXRound()
  const groups = [
    ...round.competitors.map(({ name, signals }) => ({ owner: name, signals })),
    { owner: 'Criadores', signals: round.creators?.signals ?? [] },
    { owner: 'Categoria', signals: round.category?.signals ?? [] },
  ].filter((group) => !competitorName || group.owner === competitorName)
  const wantedTopic = normalizeXTopic(topic)
  const items = groups.flatMap(({ owner, signals }) =>
    signals
      .filter((signal) => normalizeXTopic(signal.topic) === wantedTopic)
      .map((signal) => ({ owner, signal })),
  )
  const savedCount = groups.reduce((total, group) => total + group.signals.length, 0)

  const label = topic.trim()

  return (
    <XDrawer title={competitorName ? `${label} · ${competitorName}` : label} onClose={onClose}>
      {items.length === 0 && (
        <p className="text-ink-2">{savedCount} sinais gravados, nenhum sobre este assunto</p>
      )}
      <ul className="grid gap-3">
        {items.map(({ owner, signal }) => (
          <XSignalCard key={`${owner}-${signal.id}`} owner={owner} signal={signal} />
        ))}
      </ul>
    </XDrawer>
  )
}
