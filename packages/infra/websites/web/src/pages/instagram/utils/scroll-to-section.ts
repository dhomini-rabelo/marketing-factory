export function scrollToSection(sectionId: string) {
  const section = document.getElementById(sectionId)
  section?.scrollIntoView({ behavior: 'smooth' })
  section?.focus({ preventScroll: true })
}
