import { NavLink } from 'react-router'
import { Channel, type ChannelSummary } from '@/api/models/channel-analysis'
import { XRoundStatus, XTool } from '@/api/models/x'
import { ChannelBadge } from '@/layout/components/sidebar/components/initial-research-section/channel-badge'
import { Seal } from '@/layout/components/sidebar/components/seal'
import { getNavItemClassName } from '@/layout/components/sidebar/utils/nav-item-class-names'
import { useXRoundsData } from '@/layout/hooks/api/use-x-rounds-data'
import { CHANNEL_KEYS } from '@/layout/utils/competitor-analysis/keys'

type ChannelItemProps = {
  projectId: string
  summary: ChannelSummary
  isDimmed: boolean
}

export function ChannelItem({ projectId, summary, isDimmed }: ChannelItemProps) {
  const channelName = CHANNEL_KEYS.find((item) => item.key === summary.channel)?.label ?? summary.channel
  const isX = summary.channel === Channel.X_NETWORK
  const { state } = useXRoundsData({ projectId, enabled: isX })
  const realRounds = isX
    ? (state.data ?? []).filter((round) => round.tool === XTool.GROK_BOT)
    : []
  const hasRealCollection = realRounds.some((round) => round.savedCompetitorsCount > 0)
  const [latestRealRound] = [...realRounds].sort((first, second) =>
    second.startedAt.localeCompare(first.startedAt),
  )
  const isCollecting = hasRealCollection && latestRealRound?.status === XRoundStatus.PARTIAL
  const isPartialWithoutLogin = !hasRealCollection && summary.partial
  const isNotCollected = !hasRealCollection && !summary.collected

  return (
    <NavLink
      to={`/projects/${projectId}/channels/${summary.channel}`}
      className={({ isActive }) => getNavItemClassName(isActive, isDimmed)}
    >
      <ChannelBadge score={hasRealCollection ? null : summary.score} />
      <span className="grid gap-[3px]">
        <span>{channelName}</span>
        {(isPartialWithoutLogin || isNotCollected || isCollecting) && (
          <span className="flex flex-wrap gap-1">
            {isPartialWithoutLogin && <Seal tone="attention">parcial sem login</Seal>}
            {isNotCollected && <Seal tone="muted">sem coleta</Seal>}
            {isCollecting && <Seal tone="muted">em coleta</Seal>}
          </span>
        )}
      </span>
    </NavLink>
  )
}
