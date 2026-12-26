import { describe, expect, it } from 'vitest'
import { readImageSlot } from '@/pages/seo/utils/read-image-slot'

describe('readImageSlot', () => {
  it('reads the number of the card name', () => {
    expect(readImageSlot('Imagem 1: capa')).toBe(1)
    expect(readImageSlot('imagem 4: tela do relatório')).toBe(4)
  })

  it('returns null when the name has no number or the number is outside 1 to 4', () => {
    expect(readImageSlot('Capa do post')).toBeNull()
    expect(readImageSlot('Imagem 0: capa')).toBeNull()
    expect(readImageSlot('Imagem 5: extra')).toBeNull()
  })
})
