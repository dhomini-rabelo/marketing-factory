import { describeLeftOutCause } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { LeftOutCause, type LeftOutVideo } from '@/pages/channel/tiktok/utils/brand-ugc'
import { describeAccount } from '@/pages/channel/tiktok/utils/describe-account'

type CreatorsUgcLeftOutCauseProps = { cause: LeftOutCause; videos: LeftOutVideo[] }

const EXPLAINED_CAUSES = [LeftOutCause.NOT_ABOUT, LeftOutCause.UNKNOWN]

export function CreatorsUgcLeftOutCause({ cause, videos }: CreatorsUgcLeftOutCauseProps) {
  if (videos.length === 0) return null

  return (
    <li>
      <p>{describeLeftOutCause(cause, videos.length)}</p>
      {EXPLAINED_CAUSES.includes(cause) && (
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-0.5 pl-4 text-[11.5px] text-ink-3">
          {videos.map(({ post, reason }) => (
            <li key={post.videoId} className="break-words">
              <a href={post.url} target="_blank" rel="noopener noreferrer" className="font-bold text-brand">
                {describeAccount(post.account)}
              </a>{' '}
              · {reason ? `${reason} (hipótese)` : 'sem motivo anotado'}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}
