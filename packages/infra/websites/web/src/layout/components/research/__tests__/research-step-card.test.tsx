import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ResearchPromptBox } from '@/layout/components/research/research-prompt-box'
import { ResearchStepCard, type ResearchStepState } from '@/layout/components/research/research-step-card'

const STATE_CHIPS: [ResearchStepState, string][] = [
  ['blocked', 'Bloqueado'],
  ['not-done', 'Não feito'],
  ['partial', 'Parcial'],
  ['done', 'Feito'],
  ['outdated', 'Desatualizado'],
  ['unavailable', 'Indisponível'],
]

function renderCard(state: ResearchStepState, isNextStep = false) {
  return render(
    <ResearchStepCard title="1 · Coletar" state={state} isNextStep={isNextStep}>
      <p>Frase inventada</p>
    </ResearchStepCard>,
  )
}

describe('ResearchStepCard', () => {
  it.each(STATE_CHIPS)('shows the chip of the %s state', (state, label) => {
    renderCard(state)

    expect(screen.getByRole('group', { name: '1 · Coletar' })).toHaveAttribute('data-estado', state)
    expect(screen.getByText(label)).toBeInTheDocument()
  })

  it('shows no chip while the state is loading', () => {
    renderCard('loading')

    expect(screen.getByRole('heading', { name: '1 · Coletar' }).nextElementSibling).toBeNull()
  })

  it('marks only the next step', () => {
    const { unmount } = renderCard('not-done')
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
    unmount()

    renderCard('not-done', true)
    expect(screen.getByText('Próximo passo')).toBeInTheDocument()
  })
})

describe('ResearchPromptBox', () => {
  it('keeps the notes inside "Ver prompt" and the copy button outside, before it', async () => {
    const user = userEvent.setup()
    render(
      <ResearchPromptBox
        promptText="Prompt inventado"
        promptLabel="Prompt da coleta"
        copyLabel="Copiar prompt da coleta"
        copyVariant="primary"
      >
        <p>Nota inventada</p>
      </ResearchPromptBox>,
    )

    const note = screen.getByText('Nota inventada')
    const button = screen.getByRole('button', { name: 'Copiar prompt da coleta' })
    const summary = screen.getByText('Ver prompt')
    expect(note).not.toBeVisible()
    expect(button.closest('details')).toBeNull()
    expect(button.compareDocumentPosition(summary) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    await user.click(summary)

    expect(note).toBeVisible()
  })
})
