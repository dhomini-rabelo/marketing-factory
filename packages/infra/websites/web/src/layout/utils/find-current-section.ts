const ACTIVATION_OFFSET = 104
const BOTTOM_TOLERANCE = 8

export function findCurrentSection(sectionIds: string[]): string {
  const pageHeight = document.documentElement.scrollHeight
  const isAtBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= pageHeight - BOTTOM_TOLERANCE
  if (isAtBottom) return sectionIds[sectionIds.length - 1]!

  const passed = sectionIds.filter((sectionId) => {
    const section = document.getElementById(sectionId)
    return section !== null && section.getBoundingClientRect().height > 0 && section.getBoundingClientRect().top <= ACTIVATION_OFFSET
  })
  return passed[passed.length - 1] ?? sectionIds[0]!
}
