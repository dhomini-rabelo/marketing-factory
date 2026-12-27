import type { TiktokValue } from '@/api/models/tiktok-round-data'
import { ABSENCE_CLASSES } from '@/pages/channel/tiktok/components/chapters/content/content-class-names'
import { ContentInsideDetail } from '@/pages/channel/tiktok/components/chapters/content/content-inside-detail'
import { quoteOpening } from '@/pages/channel/tiktok/components/chapters/content/quote-opening'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { ValueText } from '@/pages/channel/tiktok/components/shared/value-text'
import { describeFormat } from '@/pages/channel/tiktok/utils/annotated-items'
import type { InsideVideoReading } from '@/pages/channel/tiktok/utils/inside-videos'
import { formatDay } from '@/pages/channel/tiktok/utils/number-format'
import { describeDisclosure, PaidDisclosure } from '@/pages/channel/tiktok/utils/paid-disclosure'
import { readPostSeconds, toBrazilDay } from '@/pages/channel/tiktok/utils/post-dates'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { isMissing, readListed } from '@/pages/channel/tiktok/utils/round-values'

export function ContentInsideRow({ video }: { video: InsideVideoReading }) {
  const { inside, post, origin, disclosure, item } = video
  const numbers: [string, TiktokValue][] = [
    ['likes', inside.likes],
    ['saves', inside.saves],
    ['comments', inside.comments],
  ]

  return (
    <ExpandableRow
      label={`Ficha de ${item.publisher}: ${item.opening || quoteOpening(item.opening)}`}
      cells={[
        <div className="grid gap-0.5 break-words">
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-brand"
            onClick={(event) => event.stopPropagation()}
          >
            {describeAccount(post.account)}
          </a>
          <span className="text-[11.5px] text-ink-3">
            {origin.country ?? <span className={ABSENCE_CLASSES}>país não confirmado</span>}
          </span>
          <span className="text-[11.5px] text-ink-3">{formatDay(toBrazilDay(readPostSeconds(post.videoId)))}</span>
        </div>,
        <div className="grid gap-0.5 leading-snug">
          <p className={item.opening ? 'font-bold' : ABSENCE_CLASSES}>{quoteOpening(item.opening)}</p>
          <p className="text-[11.5px] text-ink-3">
            {describeFormat(item)} · {readListed(item.sheet.speaker)}
          </p>
        </div>,
        <span className={disclosure.status === PaidDisclosure.NOT_CHECKED ? ABSENCE_CLASSES : undefined}>
          {describeDisclosure(disclosure)}
        </span>,
        ...numbers.map(([name, value]) => (
          <span key={name} className="tabular-nums">
            <ValueText value={isMissing(value) ? value : describeViews(value)} fallback="sem dado" />
          </span>
        )),
      ]}
    >
      <ContentInsideDetail video={video} />
    </ExpandableRow>
  )
}
