export const SECTION_JUMP_EVENT = 'research:section-jump'

export function announceSectionJump(sectionId: string) {
  window.dispatchEvent(new CustomEvent<string>(SECTION_JUMP_EVENT, { detail: sectionId }))
}
