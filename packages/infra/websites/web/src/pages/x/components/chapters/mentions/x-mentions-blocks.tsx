import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useState } from 'react'
import { XStageStatus, type XCompetitor } from '@/api/models/x'
import { XMentionBrandReplies } from '@/pages/x/components/chapters/mentions/x-mention-brand-replies'
import { XMentionCompanyState } from '@/pages/x/components/chapters/mentions/x-mention-company-state'
import { XMentionFilters } from '@/pages/x/components/chapters/mentions/x-mention-filters'
import { XMentionGroups } from '@/pages/x/components/chapters/mentions/x-mention-groups'
import { XMentionPanorama } from '@/pages/x/components/chapters/mentions/x-mention-panorama'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { buildXCompetitorKey } from '@/pages/x/utils/x-competitor-keys'
import {
  buildXIndicatorFocusKey,
  buildXPostFocusKey,
  buildXRepliesFocusKey,
} from '@/pages/x/utils/x-focus-key'
import {
  filterXMentionEntries,
  listXMentionEntries,
  listXMentionTopics,
  sortXMentionEntries,
  X_EMPTY_MENTION_SELECTION,
  XMentionOrder,
  type XMentionEntry,
  type XMentionSelection,
} from '@/pages/x/utils/x-mention-groups'

type XMentionsBlocksProps = {
  competitors: XCompetitor[]
}

export function XMentionsBlocks({ competitors }: XMentionsBlocksProps) {
  const { indicators, areIndicatorsFailed } = useXRound()
  const { focusTarget, focusRequest } = useXNavigation()
  const focusKey = useXFocusKey()
  const [selection, setSelection] = useState(X_EMPTY_MENTION_SELECTION)
  const [order, setOrder] = useState(XMentionOrder.NEWEST)
  const [handledRequest, setHandledRequest] = useState(0)
  const [dismissedRequest, setDismissedRequest] = useState(0)
  const entries = listXMentionEntries(competitors, indicators)
  const filtered = filterXMentionEntries(entries, selection)
  const isFocused = (entry: XMentionEntry) =>
    focusRequest !== dismissedRequest &&
    buildXPostFocusKey(entry.mention.url) === focusKey &&
    (!focusTarget?.companyName || focusTarget.companyName === entry.competitor.name)

  const focusedCompany = focusTarget?.companyName
  const isReplyListHidden = Boolean(
    selection.company &&
      focusedCompany &&
      focusedCompany !== selection.company &&
      (focusKey === buildXRepliesFocusKey(focusedCompany) ||
        focusKey ===
          buildXIndicatorFocusKey(
            buildXCompetitorKey(focusedCompany, 'mentions/replyRate/complaints'),
          )),
  )

  if (handledRequest !== focusRequest) {
    setHandledRequest(focusRequest)

    if (
      isReplyListHidden ||
      entries.some((entry) => isFocused(entry) && !filtered.includes(entry))
    ) {
      setSelection(X_EMPTY_MENTION_SELECTION)
    }
  }

  function changeSelection(next: XMentionSelection) {
    setDismissedRequest(focusRequest)
    setSelection(next)
  }

  function changeOrder(next: XMentionOrder) {
    setDismissedRequest(focusRequest)
    setOrder(next)
  }

  if (competitors.length === 0) {
    return (
      <XPartState
        what="o que falam de cada empresa"
        stage={XStageStatus.NOT_STARTED}
        hasData={false}
      >
        {null}
      </XPartState>
    )
  }

  const total = entries.length
  const selectedCompetitors = competitors.filter(
    (competitor) => !selection.company || competitor.name === selection.company,
  )
  const counter =
    filtered.length === total
      ? `${total} ${total === 1 ? 'menção lida' : 'menções lidas'}`
      : `${filtered.length} de ${total} menções`

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4">
      {competitors.map((competitor) => (
        <XMentionCompanyState key={competitor.name} competitor={competitor} />
      ))}
      <XMentionPanorama competitors={competitors} entries={entries} />
      {total > 0 && (
        <>
          <XMentionFilters
            companies={competitors.map((competitor) => competitor.name)}
            topics={listXMentionTopics(entries)}
            selection={selection}
            order={order}
            onSelectionChange={changeSelection}
            onOrderChange={changeOrder}
          />
          <p aria-live="polite" className="text-[13px] text-ink-2">
            {counter}
          </p>
          {!indicators && !areIndicatorsFailed ? (
            <p className={X_EMPTY_CARD_CLASS_NAME}>Carregando os grupos…</p>
          ) : (
            <XMentionGroups
              competitors={selectedCompetitors}
              entries={sortXMentionEntries(filtered, order)}
              selectedTopic={selection.topic}
              isFiltered={Object.values(selection).some(Boolean)}
              showsCompany={competitors.length > 1}
              isFocusActive={focusRequest !== dismissedRequest}
              isFocused={isFocused}
            />
          )}
        </>
      )}
      <XMentionBrandReplies
        competitors={selectedCompetitors}
        entries={entries}
        isFocusActive={focusRequest !== dismissedRequest}
      />
    </div>
  )
}
