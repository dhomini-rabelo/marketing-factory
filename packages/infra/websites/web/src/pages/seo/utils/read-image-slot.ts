const IMAGE_SLOT_PATTERN = /^imagem\s+(\d+)\s*:/i
const FIRST_SLOT = 1
const LAST_SLOT = 4

export function readImageSlot(imageName: string): number | null {
  const match = IMAGE_SLOT_PATTERN.exec(imageName)
  if (!match) return null

  const slot = Number(match[1])
  const isSlotInRange = slot >= FIRST_SLOT && slot <= LAST_SLOT
  return isSlotInRange ? slot : null
}
