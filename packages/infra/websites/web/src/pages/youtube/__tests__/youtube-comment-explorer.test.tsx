import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { CommentExplorer } from '@/pages/youtube/components/chapters/competitors/comment-explorer'

describe('YouTube comment explorer', () => {
  it('shows the comments read with their topics and opens the complete list', async () => {
    const [comment] = STUDY_RESEARCH.comments
    const comments = [comment!, { ...comment!, kind: 'praise' as const, summary: 'elogia o resumo', quote: null }]
    render(<CommentExplorer research={{ ...STUDY_RESEARCH, comments }} />)

    expect(screen.getByRole('region', { name: 'Perguntas por assunto' })).toHaveTextContent('celular')
    expect(screen.queryByText('elogia o resumo')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'ver todos os comentários (2)' }))

    const dialog = screen.getByRole('dialog')
    expect(within(dialog).getByText('elogia o resumo')).toBeInTheDocument()
    expect(within(dialog).getAllByRole('link', { name: 'Como gravar o Google Meet' })[0]).toHaveAttribute(
      'href',
      expect.stringContaining('third-1'),
    )
  })

  it('writes a plain text when no comment has a question', () => {
    render(<CommentExplorer research={{ ...STUDY_RESEARCH, comments: [] }} />)

    expect(screen.getByText('Nenhuma pergunta nos comentários.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /ver todos os comentários/ })).not.toBeInTheDocument()
  })
})
