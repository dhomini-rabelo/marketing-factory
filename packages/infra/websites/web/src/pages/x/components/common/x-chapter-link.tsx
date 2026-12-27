import { scrollToSection } from '@/layout/utils/scroll-to-section'
import { type XChapterId, X_CHAPTERS } from '@/pages/x/utils/x-chapters'

export function XChapterLink({ chapter }: { chapter: XChapterId }) {
  return (
    <button
      type="button"
      className="rounded-1 text-[12.5px] font-semibold text-brand focus-visible:outline-2 focus-visible:outline-brand"
      onClick={() => scrollToSection(X_CHAPTERS[chapter].anchor)}
    >
      ver em {X_CHAPTERS[chapter].label}
    </button>
  )
}
