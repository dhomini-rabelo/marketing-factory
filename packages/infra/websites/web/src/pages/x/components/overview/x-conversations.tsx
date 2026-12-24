import type { XConversation } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XConversationItem } from '@/pages/x/components/overview/x-conversation-item'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'

type XConversationsProps = {
  conversations: XConversation[]
}

export function XConversations({ conversations = [] }: XConversationsProps) {
  return (
    <XSpacesPart title="Conversas para responder agora">
      <p className="text-xs text-ink-2">O bot não responde. Quem publica é você.</p>
      {conversations.length === 0 && <XReason field="conversations" />}
      {conversations.length > 0 && (
        <ol className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          {conversations.map((conversation) => (
            <XConversationItem key={conversation.url} conversation={conversation} />
          ))}
        </ol>
      )}
    </XSpacesPart>
  )
}
