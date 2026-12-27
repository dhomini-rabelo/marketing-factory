import { scrollToSection } from '@/layout/utils/scroll-to-section'

export function goToChapter(chapterId: string) {
  const block = document
    .getElementById(chapterId)
    ?.querySelector<HTMLDetailsElement>(':scope > details[data-chapter-block]')

  if (block) block.open = true

  scrollToSection(chapterId)
}
