import { describe, expect, it } from 'vitest'
import { X_CHAPTERS } from '@/pages/x/utils/x-chapters'

describe('X research chapters', () => {
  it('has the nine chapters in the reading order', () => {
    expect(Object.values(X_CHAPTERS).map((chapter) => [chapter.anchor, chapter.label])).toEqual([
      ['x-visao-geral', 'Visão geral'],
      ['x-o-que-falam', 'O que falam'],
      ['x-pessoas', 'Pessoas'],
      ['x-o-que-publicam', 'O que publicam'],
      ['x-categoria', 'Categoria'],
      ['x-momentos', 'Momentos'],
      ['x-criadores', 'Criadores'],
      ['x-espaco-vazio', 'Espaço vazio'],
      ['x-empresas', 'Empresas'],
    ])
    expect(Object.values(X_CHAPTERS).every((chapter) => chapter.question.endsWith('?'))).toBe(true)
  })
})
