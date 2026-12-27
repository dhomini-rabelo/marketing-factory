import { AdsSheetDetail } from '@/pages/channel/tiktok/components/chapters/content/ads-sheet-detail'
import { ABSENCE_CLASSES } from '@/pages/channel/tiktok/components/chapters/content/content-class-names'
import type { InsideVideoReading } from '@/pages/channel/tiktok/utils/inside-videos'
import { describeViews } from '@/pages/channel/tiktok/utils/post-views'
import { isMissing } from '@/pages/channel/tiktok/utils/round-values'

const SHOWN_QUESTIONS = 5

export function ContentInsideDetail({ video }: { video: InsideVideoReading }) {
  const { inside, post, item } = video
  const views = isMissing(post.views) ? { missing: 'sem dado' } : describeViews(post.views)
  const sheetItem = { ...item, views }
  const questions = inside.commentQuestions.slice(0, SHOWN_QUESTIONS)

  return (
    <div className="grid gap-2">
      <AdsSheetDetail item={sheetItem} />
      <p className="break-words leading-snug">
        {isMissing(post.caption) ? (
          <span className={ABSENCE_CLASSES}>legenda: sem dado</span>
        ) : (
          <>
            <span className="text-ink-3">Legenda: </span>
            {post.caption}
          </>
        )}
      </p>
      {questions.length === 0 ? (
        <p className={ABSENCE_CLASSES}>perguntas dos comentários: sem dado</p>
      ) : (
        <div className="grid gap-1">
          <p className="text-ink-3">Perguntas nos comentários (resumo do Claude, hipótese)</p>
          <ul aria-label="Perguntas nos comentários" className="list-disc pl-4">
            {questions.map((question, position) => (
              <li key={position}>{question}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
