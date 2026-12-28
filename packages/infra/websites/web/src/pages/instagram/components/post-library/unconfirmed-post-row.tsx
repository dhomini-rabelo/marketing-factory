import type { InstagramUnconfirmedPost } from '@/api/models/instagram'
import { PostHeadline } from '@/pages/instagram/components/post-library/post-headline'
import {
  describeAccount,
  describeLink,
  describePostDate,
  describeUnavailability,
} from '@/pages/instagram/utils/post-labels'
import { TOPIC_LABELS } from '@/pages/instagram/utils/topic-labels'

type UnconfirmedPostRowProps = {
  post: InstagramUnconfirmedPost
}

export function UnconfirmedPostRow({ post }: UnconfirmedPostRowProps) {
  const unavailability = describeUnavailability(post)

  return (
    <li className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1 border-t border-line py-2.5">
      <span className="justify-self-start rounded-full border border-line px-1.5 text-[10.5px] font-bold text-ink-3">
        tema não confirmado
      </span>
      <div className="min-w-0">
        <PostHeadline post={post} />
      </div>
      <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-ink-3">
        <b className="break-all text-ink-2">{describeAccount(post)}</b>
        <span>{describePostDate(post)}</span>
      </p>
      <a
        href={post.link}
        target="_blank"
        rel="noopener noreferrer"
        className="justify-self-start break-all text-[11.5px] font-semibold text-brand"
      >
        {describeLink(post)} ↗
      </a>
      {unavailability && <p className="text-[11.5px] font-bold text-attention">{unavailability}</p>}
      {post.topicChecks.length === 0 && (
        <p className="text-[12px] text-ink-2">nenhum tema conferido na coleta</p>
      )}
      {post.topicChecks.map(({ topic, reason }) => (
        <p key={topic} className="break-words text-[12px] text-ink-2">
          tema conferido: {TOPIC_LABELS[topic]} · anotação da coleta: {reason}
        </p>
      ))}
    </li>
  )
}
