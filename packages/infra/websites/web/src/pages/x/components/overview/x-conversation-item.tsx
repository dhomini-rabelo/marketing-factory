import { useRef } from 'react'
import { type XConversation, XEvidenceKind } from '@/api/models/x-round-document'
import { CopyButton } from '@/layout/components/common/copy-button/copy-button'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { resolveXProof, XProofKind } from '@/pages/x/utils/x-proofs'

type XConversationItemProps = {
  conversation: XConversation
}

export function XConversationItem({ conversation }: XConversationItemProps) {
  const { round, indicators } = useXRound()
  const draftRef = useRef<HTMLParagraphElement>(null)
  const post = resolveXProof(
    { kind: XEvidenceKind.MENTION, url: conversation.url },
    { round, indicators },
  )

  return (
    <li className="grid gap-1 border-t border-line px-3.5 py-2.5 first:border-t-0 [overflow-wrap:anywhere]">
      {post.kind === XProofKind.ITEM ? (
        <p>
          <span className="font-semibold">{post.text}</span>
          <span className="text-ink-2"> · {formatXDate(post.date)}</span>
        </p>
      ) : (
        <p className="text-ink-2">O texto do post não está gravado nesta rodada</p>
      )}
      <p>{conversation.reason}</p>
      <p className="text-xs">
        <XExternalLink href={conversation.url}>Abrir no X</XExternalLink>
      </p>
      <details>
        <summary className="cursor-pointer font-semibold text-brand">Rascunho de resposta</summary>
        <p ref={draftRef} className="mt-2">
          {conversation.draftReply}
        </p>
        {conversation.caution && <p className="mt-2 text-attention">{conversation.caution}</p>}
        <CopyButton
          textToCopy={conversation.draftReply}
          selectableRef={draftRef}
          label="Copiar rascunho"
          variant="secondary"
        />
      </details>
    </li>
  )
}
