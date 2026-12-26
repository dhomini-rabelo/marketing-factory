import { useState } from 'react'
import type { XCompetitor } from '@/api/models/x'
import { XMentionCard } from '@/pages/x/components/competitor/mentions/x-mention-card'
import { useXFocusKey } from '@/pages/x/hooks/use-x-focus-key'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { rankXMentions, X_VISIBLE_MENTIONS } from '@/pages/x/utils/x-mentions'

type XMentionListProps = {
  competitor: XCompetitor
}

export function XMentionList({ competitor }: XMentionListProps) {
  const { mentions } = competitor
  const focusKey = useXFocusKey()
  const [isExpanded, setIsExpanded] = useState(false)
  const ranked = rankXMentions(mentions)
  const hidden = ranked.slice(X_VISIBLE_MENTIONS)
  const isFocusHidden = hidden.some((mention) => buildXPostFocusKey(mention.url) === focusKey)

  if (isFocusHidden && !isExpanded) {
    setIsExpanded(true)
  }

  return (
    <>
      <ul aria-label="Menções" className="grid items-start gap-3 md:grid-cols-2">
        {(isExpanded ? ranked : ranked.slice(0, X_VISIBLE_MENTIONS)).map((mention) => (
          <XMentionCard key={mention.url} mention={mention} competitor={competitor} />
        ))}
      </ul>
      {!isExpanded && hidden.length > 0 && (
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          className="justify-self-start font-semibold text-brand underline"
        >
          ver todas as {ranked.length} menções
        </button>
      )}
    </>
  )
}
