import { XMentionGroup, type XCompetitor } from '@/api/models/x'
import { XMentionComparisons } from '@/pages/x/components/chapters/mentions/x-mention-comparisons'
import { XMentionGroupSection } from '@/pages/x/components/chapters/mentions/x-mention-group'
import { XMentionSwitches } from '@/pages/x/components/chapters/mentions/x-mention-switches'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  isXSwitchUnchecked,
  X_UNGROUPED,
  type XMentionEntry,
  type XMentionGroupId,
} from '@/pages/x/utils/x-mention-groups'

type XMentionGroupsProps = {
  competitors: XCompetitor[]
  entries: XMentionEntry[]
  selectedTopic: string
  isFiltered: boolean
  showsCompany: boolean
  isFocusActive: boolean
  isFocused: (entry: XMentionEntry) => boolean
}

type XGroupText = {
  id: XMentionGroupId
  title: string
  showAll: (total: number) => string
  isByTopic?: boolean
}

const GROUPS: XGroupText[] = [
  {
    id: XMentionGroup.COMPLAINTS,
    title: 'Queixas',
    showAll: (total) => `Ver as ${total} queixas`,
    isByTopic: true,
  },
  { id: XMentionGroup.SWITCHES, title: 'Trocas', showAll: (total) => `Ver as ${total} trocas` },
  {
    id: XMentionGroup.COMPARISONS,
    title: 'Comparações',
    showAll: (total) => `Ver as ${total} comparações`,
  },
  {
    id: XMentionGroup.REQUESTS,
    title: 'Pedidos e dúvidas',
    showAll: (total) => `Ver os ${total} pedidos e dúvidas`,
  },
  {
    id: XMentionGroup.PRAISE,
    title: 'Elogios',
    showAll: (total) => `Ver os ${total} elogios`,
    isByTopic: true,
  },
  {
    id: XMentionGroup.ONLY_MENTIONS,
    title: 'Só citam',
    showAll: (total) => `Ver as ${total} menções que só citam`,
  },
  {
    id: X_UNGROUPED,
    title: 'Sem grupo',
    showAll: (total) => `Ver as ${total} menções sem grupo`,
  },
]

export function XMentionGroups({
  competitors,
  entries,
  selectedTopic,
  isFiltered,
  showsCompany,
  isFocusActive,
  isFocused,
}: XMentionGroupsProps) {
  const { indicators } = useXRound()
  const common = { selectedTopic, showsCompany, isFocusActive, isFocused }

  if (!indicators) {
    return (
      <>
        <p className="rounded-3 bg-card p-3 text-[13px] text-attention shadow-1">
          Não foi possível carregar os grupos. As menções aparecem por data.
        </p>
        <XMentionGroupSection
          {...common}
          title="Todas as menções"
          showAllLabel={`Ver as ${entries.length} menções`}
          entries={entries}
          isByTopic={false}
        />
      </>
    )
  }

  const unchecked = competitors.filter(
    (competitor) => competitor.mentions.length > 0 && isXSwitchUnchecked(competitor, indicators),
  )

  return GROUPS.map(({ id, title, showAll, isByTopic = false }) => {
    const items = entries.filter((entry) => entry.group === id)
    const isComplaints = id === XMentionGroup.COMPLAINTS
    const isSwitches = id === XMentionGroup.SWITCHES

    if (items.length === 0 && !isComplaints && !(isSwitches && unchecked.length > 0)) {
      return null
    }

    const section = { ...common, title, showAllLabel: showAll(items.length), entries: items }

    if (isSwitches) {
      return <XMentionSwitches key={id} {...section} unchecked={unchecked} />
    }

    if (id === XMentionGroup.COMPARISONS) {
      return <XMentionComparisons key={id} {...section} />
    }

    return (
      <XMentionGroupSection
        {...section}
        key={id}
        isByTopic={isByTopic}
        emptyText={
          isComplaints
            ? `Nenhuma queixa ${isFiltered ? 'com estes filtros' : 'nas menções lidas'}.`
            : undefined
        }
      />
    )
  })
}
