import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { MouseEvent } from 'react'
import type { XCompetitor } from '@/api/models/x'
import { XReason } from '@/pages/x/components/common/x-reason'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { listXBrandReplyPairs } from '@/pages/x/utils/x-brand-replies'
import { X_CHAPTERS } from '@/pages/x/utils/x-chapters'
import { buildXMentionsDestination } from '@/pages/x/utils/x-destination'
import { buildXRepliesFocusKey } from '@/pages/x/utils/x-focus-key'

type XAccountRepliesProps = {
  competitor: XCompetitor
}

export function XAccountReplies({ competitor }: XAccountRepliesProps) {
  const { goTo } = useXNavigation()
  const posts = competitor.posts.filter((post) => !post.isRepost)
  const separated = posts.filter((post) => post.isReply !== null)
  const replies = separated.filter((post) => post.isReply)
  const unknownCount = posts.length - separated.length
  const listedCount = listXBrandReplyPairs(competitor).length
  const dates = replies.map((post) => post.publishedAt).sort()

  function handleOpenList(event: MouseEvent) {
    event.preventDefault()
    goTo(buildXMentionsDestination(competitor.name), buildXRepliesFocusKey(competitor.name))
  }

  const describeReplies = () => {
    if (replies.length === 0) {
      return `Nenhuma resposta da conta entre ${separated.length} posts lidos.`
    }

    const [first] = dates
    const last = dates[dates.length - 1]
    const count =
      replies.length === 1
        ? '1 resposta da conta lida'
        : `${replies.length} respostas da conta lidas`
    const period =
      formatXDate(first) === formatXDate(last)
        ? `em ${formatXDate(first)}`
        : `de ${formatXDate(first)} a ${formatXDate(last)}`

    return `${count}, ${period}.`
  }

  if (posts.length === 0 && listedCount === 0) {
    return <XReason field="replies" limits={competitor.limits} isCard />
  }

  return (
    <div className={X_EMPTY_CARD_CLASS_NAME}>
      {posts.length === 0 && <XReason field="replies" limits={competitor.limits} />}
      {posts.length > 0 && separated.length === 0 && (
        <p>Respostas da conta ainda não separadas.</p>
      )}
      {separated.length > 0 && <p>{describeReplies()}</p>}
      {separated.length > 0 && unknownCount > 0 && (
        <p className="text-[12px] text-ink-3">Posts sem essa separação: {unknownCount}</p>
      )}
      {listedCount > replies.length && (
        <p className="text-[12px] text-ink-3">
          Com as achadas nas menções, a lista tem {listedCount}.
        </p>
      )}
      {listedCount > 0 && (
        <p>
          <a
            href={`#${X_CHAPTERS.mentions.anchor}`}
            onClick={handleOpenList}
            className="font-semibold text-brand underline"
          >
            Ver as respostas de {competitor.name}
          </a>
        </p>
      )}
    </div>
  )
}
