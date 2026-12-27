import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useEffect, useState } from 'react'
import type { XCreator, XCreatorsDocument } from '@/api/models/x-round-document'
import { XCreatorCard } from '@/pages/x/components/creators/x-creator-card'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsEmptyReason } from '@/pages/x/components/creators/x-creators-empty-reason'
import {
  X_EMPTY_SELECTION,
  XCreatorsListFilters,
  type XCreatorsListSelection,
} from '@/pages/x/components/creators/x-creators-list-filters'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import {
  buildXCreatorFocusKey,
  listXCreatorTools,
  matchesXCreatorFilter,
  sortXCreatorsByFollowers,
  summarizeXDisclosure,
  X_CREATORS_LIST_FOCUS_KEY,
  X_OTHER_TOOLS,
  type XCreatorsFilter,
} from '@/pages/x/utils/x-creators'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { X_CREATOR_TYPE_LABELS, X_LANGUAGE_LABELS } from '@/pages/x/utils/x-labels'

type XCreatorsListProps = {
  creators: XCreatorsDocument
  filter: XCreatorsFilter | null
  onClearFilter: () => void
}

const TITLE = 'Criadores'

function matchesSelection(
  creator: XCreator,
  selection: XCreatorsListSelection,
  competitorNames: string[],
): boolean {
  const { tool, type, language, disclosure } = selection

  return (
    (!tool || listXCreatorTools(creator, competitorNames).includes(tool)) &&
    (!type || creator.type === type) &&
    (!language || creator.language === language) &&
    (!disclosure || summarizeXDisclosure(creator.videos) === disclosure)
  )
}

function isFocusedBy(creator: XCreator, focusKey: string): boolean {
  return (
    buildXCreatorFocusKey(creator.handle) === focusKey ||
    creator.videos.some((video) => buildXPostFocusKey(video.url) === focusKey)
  )
}

export function XCreatorsList({ creators, filter, onClearFilter }: XCreatorsListProps) {
  const { round } = useXRound()
  const focusKey = useXFocusKey()
  const { focusRequest } = useXNavigation()
  const competitorNames = round.expectedCompetitors.map((competitor) => competitor.name)
  const target = creators.creators.find((creator) => isFocusedBy(creator, focusKey ?? ''))
  const [local, setLocal] = useState({ selection: X_EMPTY_SELECTION, request: focusRequest })
  const isHiddenByFilter = Boolean(
    filter && target && !matchesXCreatorFilter(target, filter),
  )

  if (local.request !== focusRequest) {
    const isHiddenBySelection = Boolean(
      target && !matchesSelection(target, local.selection, competitorNames),
    )
    const mustReset = focusKey === X_CREATORS_LIST_FOCUS_KEY || isHiddenBySelection
    setLocal({
      selection: mustReset ? X_EMPTY_SELECTION : local.selection,
      request: focusRequest,
    })
  }

  const { selection } = local
  const visible = sortXCreatorsByFollowers(creators.creators).filter(
    (creator) =>
      matchesSelection(creator, selection, competitorNames) &&
      (!filter || matchesXCreatorFilter(creator, filter)),
  )

  useEffect(() => {
    if (isHiddenByFilter) {
      onClearFilter()
    }
  }, [isHiddenByFilter, onClearFilter])

  if (creators.creators.length === 0) {
    return (
      <XCreatorsBlock title={TITLE} focusKey={X_CREATORS_LIST_FOCUS_KEY}>
        <XCreatorsEmptyReason creators={creators} />
      </XCreatorsBlock>
    )
  }

  const total = creators.creators.length

  return (
    <XCreatorsBlock
      title={TITLE}
      subtitle={visible.length === total ? `${total} no total` : `${visible.length} de ${total}`}
      isReading
      focusKey={X_CREATORS_LIST_FOCUS_KEY}
    >
      <XCreatorsListFilters
        tools={[...competitorNames, X_OTHER_TOOLS]}
        selection={selection}
        onChange={(changed) => setLocal({ selection: changed, request: focusRequest })}
      />
      {filter && (
        <p className="text-[13px]">
          Filtro da matriz: {X_CREATOR_TYPE_LABELS[filter.type]} · {X_LANGUAGE_LABELS[filter.language]}{' '}
          <button type="button" className="font-semibold text-brand underline" onClick={onClearFilter}>
            limpar filtro
          </button>
        </p>
      )}
      <p className="text-xs text-ink-3">Sem aviso não quer dizer espontâneo.</p>
      {visible.length === 0 && <p className={X_EMPTY_CARD_CLASS_NAME}>Nenhum criador com este filtro</p>}
      <ul aria-label="Cartões de criadores" className="grid items-start gap-3 md:grid-cols-2">
        {visible.map((creator) => (
          <XCreatorCard key={creator.handle} creator={creator} limits={creators.limits} />
        ))}
      </ul>
    </XCreatorsBlock>
  )
}
