import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Questions } from '@/pages/instagram/components/questions/questions'
import { RESEARCH_CHAPTERS } from '@/pages/instagram/utils/research-questions'

const MARKS = 'ainda sem resposta no appetapa 2 · Claude Code'

const QUESTION_IDS_BY_CHAPTER = {
  Mercado: ['1.1', '1.2', '1.3', '1.4'],
  Clientes: ['2.1', '2.2', '2.3', '2.4'],
  Concorrentes: ['3.1', '3.2', '3.4', '3.5'],
  Canal: ['4.1', '4.2', '4.3', '4.4'],
  Conteúdo: ['5.1', '5.2', '5.3', '5.4', '5.5'],
  Criadores: ['6.1', '6.3', '6.4'],
  Oportunidades: ['7.1', '7.2', '7.3'],
}

describe('Questions', () => {
  it('lists the 27 questions in seven chapters', () => {
    render(<Questions />)

    const chapters = screen.getAllByRole('region')
    const idsByChapter = Object.fromEntries(
      chapters.map((chapter) => [
        chapter.getAttribute('aria-label'),
        within(chapter)
          .getAllByRole('listitem')
          .map((item) => item.textContent?.slice(0, 3))
          .sort(),
      ]),
    )

    expect(chapters).toHaveLength(7)
    expect(screen.getAllByRole('listitem')).toHaveLength(27)
    expect(idsByChapter).toEqual(QUESTION_IDS_BY_CHAPTER)
  })

  it('shows each question with no answer, only with the step that answers it', () => {
    render(<Questions />)

    const expectedTexts = RESEARCH_CHAPTERS.flatMap((chapter) => chapter.questions).map(
      ({ id, question }) => `${id}${question}${MARKS}`,
    )

    const shownTexts = screen.getAllByRole('listitem').map((item) => item.textContent)

    expect(screen.getAllByText('ainda sem resposta no app')).toHaveLength(27)
    expect(shownTexts.sort()).toEqual(expectedTexts.sort())
  })
})
