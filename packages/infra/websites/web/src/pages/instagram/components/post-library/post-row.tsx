import { useState } from 'react'
import type { InstagramLibraryPost } from '@/api/models/instagram'
import { PostDetail } from '@/pages/instagram/components/post-library/post-detail'
import { PostHeadline } from '@/pages/instagram/components/post-library/post-headline'
import { PostMetric } from '@/pages/instagram/components/post-library/post-metric'
import { WordBaitNote } from '@/pages/instagram/components/post-library/word-bait-note'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import {
  describeAccount,
  describeDivergentLoginViews,
  describeFollowers,
  describeHypothesis,
  describeLink,
  describeMeasuredNumber,
  describePostDate,
  describeTimesNormal,
  describeUnavailability,
  describeViewsPerFollower,
  hasDivergentViews,
  isNotWatched,
} from '@/pages/instagram/utils/post-labels'

type PostRowProps = {
  post: InstagramLibraryPost
}

export function PostRow({ post }: PostRowProps) {
  const [isOpen, setIsOpen] = useState(false)
  const { library } = usePostLibrary()
  const hypothesis = describeHypothesis(
    post,
    library.posts.map(({ code }) => code),
  )
  const unavailability = describeUnavailability(post)
  const isDivergent = hasDivergentViews(post)
  const isCompared = post.timesNormal !== null && !isDivergent
  const shownHypothesis = isOpen ? null : hypothesis

  function handleToggle() {
    setIsOpen((current) => !current)
  }

  return (
    <li className="border-t border-line first:border-t-0">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,330px)_24px] items-start gap-x-3 gap-y-1.5 py-2.5 max-md:grid-cols-[minmax(0,1fr)_24px]">
        <div className="grid min-w-0 gap-1">
          <button
            type="button"
            aria-expanded={isOpen}
            className="justify-self-start text-left"
            onClick={handleToggle}
          >
            <PostHeadline post={post} />
          </button>
          <p className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11.5px] text-ink-3">
            <b className="text-ink-2">{describeAccount(post)}</b>
            <span>{describeFollowers(post)}</span>
            <span>{describePostDate(post)}</span>
            {isNotWatched(post) && (
              <span className="rounded-full border border-line px-1.5 text-[10.5px] font-bold text-ink-3">
                não assistido
              </span>
            )}
          </p>
          {shownHypothesis && (
            <p className="line-clamp-3 text-[12px] text-ink-2">
              <span className="mr-1.5 rounded-full border border-brand px-1.5 text-[10.5px] font-bold text-brand">
                Leitura do Claude (hipótese)
              </span>
              {shownHypothesis}
            </p>
          )}
          {post.facts.asksForWordComment && <WordBaitNote />}
          {isDivergent && (
            <p className="text-[11.5px] font-semibold text-attention">
              {describeDivergentLoginViews(post)}
            </p>
          )}
          <a
            href={post.link}
            target="_blank"
            rel="noopener noreferrer"
            className="justify-self-start break-all text-[11.5px] font-semibold text-brand"
          >
            {describeLink(post)} ↗
          </a>
          {unavailability && (
            <p className="text-[11.5px] font-bold text-attention">{unavailability}</p>
          )}
        </div>
        <dl className="grid grid-cols-3 gap-2 max-md:col-start-1 max-md:row-start-2">
          <PostMetric
            label="visualizações, página pública"
            value={describeMeasuredNumber(post.publicPageViews)}
          />
          <PostMetric label="por seguidor" value={describeViewsPerFollower(post)} />
          <PostMetric
            label={isCompared ? 'o normal, aba com login' : 'vezes o normal'}
            value={describeTimesNormal(post)}
          />
        </dl>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={isOpen ? 'fechar o post' : 'abrir o post'}
          className="text-brand max-md:col-start-2 max-md:row-start-1"
          onClick={handleToggle}
        >
          {isOpen ? '▾' : '▸'}
        </button>
      </div>
      {isOpen && <PostDetail code={post.code} />}
    </li>
  )
}
