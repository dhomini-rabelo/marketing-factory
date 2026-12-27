import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import type { XCompetitor } from '@/api/models/x'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { XQuote } from '@/pages/x/components/common/x-quote'
import { XReason } from '@/pages/x/components/common/x-reason'
import { formatXDate } from '@/pages/x/utils/format-x-date'
import { X_CHAPTERS } from '@/pages/x/utils/x-chapters'

type XAccountRepliesProps = {
  competitor: XCompetitor
}

export function XAccountReplies({ competitor }: XAccountRepliesProps) {
  const posts = competitor.posts.filter((post) => !post.isRepost)
  const separated = posts.filter((post) => post.isReply !== null)
  const replies = separated.filter((post) => post.isReply)
  const unknownCount = posts.length - separated.length

  if (posts.length === 0) {
    return <XReason field="replies" limits={competitor.limits} isCard />
  }

  if (separated.length === 0) {
    return <p className={X_EMPTY_CARD_CLASS_NAME}>Respostas da conta ainda não separadas.</p>
  }

  return (
    <div className="grid gap-2">
      {replies.length === 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>
          Nenhuma resposta da conta entre {separated.length} posts lidos.
        </p>
      )}
      {unknownCount > 0 && (
        <p className="text-[12px] text-ink-3">Posts sem essa separação: {unknownCount}</p>
      )}
      <ul aria-label={`Respostas de ${competitor.name}`} className="grid gap-3">
        {replies.map((post) => (
          <li key={post.url} className="grid gap-3 rounded-2 bg-card px-3.5 py-3 shadow-1 md:grid-cols-2">
            <div className="grid content-start gap-1.5">
              <p className="text-xs font-semibold text-ink-2">Post respondido</p>
              {post.replyTo?.text ? (
                <XQuote text={post.replyTo.text} language={null} translation={post.replyTo.textPt} />
              ) : (
                <p className="text-ink-2">O post respondido não foi gravado</p>
              )}
              {post.replyTo && (
                <p>
                  <XExternalLink href={post.replyTo.url}>Abrir o post no X</XExternalLink>
                </p>
              )}
            </div>
            <div className="grid content-start gap-1.5">
              <p className="text-xs font-semibold text-ink-2">
                Resposta da conta · {formatXDate(post.publishedAt)}
              </p>
              <XQuote
                text={post.text}
                language={post.language}
                translation={post.textPt}
                isTruncated={post.textTruncated}
              />
              <p>
                <XExternalLink href={post.url}>Abrir no X</XExternalLink>
              </p>
            </div>
          </li>
        ))}
      </ul>
      <p>
        <a href={`#${X_CHAPTERS.mentions.anchor}`} className="font-semibold text-brand underline">
          Como a empresa responde
        </a>
      </p>
    </div>
  )
}
