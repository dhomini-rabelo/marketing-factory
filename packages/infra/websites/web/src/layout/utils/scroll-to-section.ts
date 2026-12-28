import { openEnclosingDetails } from '@/layout/utils/open-enclosing-details'
import { announceSectionJump } from '@/layout/utils/section-jump'

export function scrollToSection(sectionId: string, behavior: ScrollBehavior = 'smooth') {
  const section = document.getElementById(sectionId)

  if (section === null) return

  openEnclosingDetails(section)
  const chapterBlock = section.querySelector<HTMLDetailsElement>(':scope > details[data-chapter-block]')
  if (chapterBlock) chapterBlock.open = true

  announceSectionJump(sectionId)
  section.scrollIntoView({ behavior, block: 'start' })

  if (!section.hasAttribute('tabindex')) section.setAttribute('tabindex', '-1')
  section.focus({ preventScroll: true })
}
