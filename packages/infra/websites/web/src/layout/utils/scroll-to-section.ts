import { openEnclosingDetails } from '@/layout/utils/open-enclosing-details'

export function scrollToSection(sectionId: string) {
  const section = document.getElementById(sectionId)

  if (section === null) return

  openEnclosingDetails(section)
  section.scrollIntoView({ behavior: 'smooth', block: 'start' })
}
