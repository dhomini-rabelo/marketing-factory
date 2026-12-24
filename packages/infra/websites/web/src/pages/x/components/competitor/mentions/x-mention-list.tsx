import { useState } from 'react'
import type { XMention } from '@/api/models/x-competitor'
import { XMentionCard } from '@/pages/x/components/competitor/mentions/x-mention-card'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { rankXMentions, X_VISIBLE_MENTIONS } from '@/pages/x/utils/x-mentions'

type XMentionListProps = {
  mentions: XMention[]
}

export function XMentionList({ mentions }: XMentionListProps) {
  const { focusKey } = useXNavigation()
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
          <XMentionCard key={mention.url} mention={mention} />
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
