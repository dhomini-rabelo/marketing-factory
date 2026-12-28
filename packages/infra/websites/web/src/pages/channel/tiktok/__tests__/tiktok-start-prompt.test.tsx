import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { TiktokRoundStatus } from '@/api/models/tiktok'
import { API_URL } from '@/core/config'
import { makeTiktokRoundDetails } from '@/pages/channel/tiktok/__tests__/render-tiktok-round'
import { TiktokCopyPrompt } from '@/pages/channel/tiktok/components/start/tiktok-copy-prompt'
import { TiktokResearchSteps } from '@/pages/channel/tiktok/components/start/tiktok-research-steps'
import { buildAnalysisPrompt } from '@/pages/channel/tiktok/utils/build-analysis-prompt'

const PROMPT = buildAnalysisPrompt({ projectId: 'p1', apiUrl: API_URL })
const NEW_PROMPT = buildAnalysisPrompt({ projectId: 'p1', apiUrl: API_URL, scriptVersion: 2 })

function renderInProject(ui: Parameters<typeof renderWithProviders>[0]) {
  const view = renderWithProviders(ui, { initialEntry: '/p1', routePath: '/:projectId' })
  const writeText = vi.spyOn(navigator.clipboard, 'writeText')
  const getText = () => document.querySelector('pre')

  return { ...view, writeText, getText }
}

function makeOpenRound(status: TiktokRoundStatus, missingQueries: number[] = [], scriptVersion?: 2) {
  return makeTiktokRoundDetails({ data: { scriptVersion }, round: { status, missingQueries } })
}

function getStep(title: string) {
  return screen.getByRole('group', { name: title })
}

describe('TiktokResearchSteps', () => {
  it.each([
    ['without a round', false, undefined, 'not-done', true],
    ['with a partial round', true, makeOpenRound(TiktokRoundStatus.PARTIAL, [1]), 'partial', true],
    ['with a complete round', true, makeOpenRound(TiktokRoundStatus.COMPLETE), 'done', false],
    ['while the round is not open', true, undefined, 'loading', false],
  ])('gives both steps the state of the research %s', (_, hasRounds, openRound, state, isScriptNext) => {
    renderInProject(<TiktokResearchSteps hasRounds={hasRounds} openRound={openRound} onOpenScript={vi.fn()} />)

    expect(getStep('1 · Salvar as páginas')).toHaveAttribute('data-estado', state)
    expect(getStep('2 · Analisar')).toHaveAttribute('data-estado', state)
    expect(within(getStep('1 · Salvar as páginas')).queryAllByText('Próximo passo')).toHaveLength(isScriptNext ? 1 : 0)
    expect(within(getStep('2 · Analisar')).queryByText('Próximo passo')).not.toBeInTheDocument()
  })

  it.each([
    [
      'without a round',
      false,
      undefined,
      'Salve as páginas e faça as consultas do roteiro.',
      'Cole no Claude, com a pasta das páginas e as anotações.',
    ],
    [
      'with a round of the pages script',
      true,
      makeOpenRound(TiktokRoundStatus.PARTIAL, [1], 2),
      'Salve as páginas e faça as consultas do roteiro.',
      'Cole no Claude, com a pasta das páginas e as anotações.',
    ],
    [
      'with an old round, which has no pages',
      true,
      makeOpenRound(TiktokRoundStatus.PARTIAL, [1]),
      'Rodada antiga, sem páginas: faça as consultas do roteiro.',
      'Cole no Claude, com as anotações.',
    ],
  ])('tells each step what to do %s', (_, hasRounds, openRound, scriptText, analysisText) => {
    renderInProject(<TiktokResearchSteps hasRounds={hasRounds} openRound={openRound} onOpenScript={vi.fn()} />)

    expect(within(getStep('1 · Salvar as páginas')).getByText(scriptText)).toBeInTheDocument()
    expect(within(getStep('2 · Analisar')).getByText(analysisText)).toBeInTheDocument()
  })

  it('asks for the script from the first step, which has no prompt to copy', async () => {
    const onOpenScript = vi.fn()
    const { user } = renderInProject(<TiktokResearchSteps hasRounds={false} onOpenScript={onOpenScript} />)
    const step = within(getStep('1 · Salvar as páginas'))

    expect(step.queryByRole('button', { name: /Copiar/ })).not.toBeInTheDocument()
    await user.click(step.getByRole('button', { name: 'Ver o roteiro' }))

    expect(onOpenScript).toHaveBeenCalledOnce()
  })

  it('copies the prompt of the version of the open round, with what it still asks for', async () => {
    const openRound = makeOpenRound(TiktokRoundStatus.PARTIAL, [32, 33])
    const { user, writeText } = renderInProject(<TiktokResearchSteps hasRounds openRound={openRound} onOpenScript={vi.fn()} />)

    expect(screen.getByText('rodada parcial: faltam 2 consultas; anote-as e copie o prompt para completar')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(writeText).toHaveBeenCalledWith(PROMPT)
  })

  it('shows no button while the round is not open', () => {
    renderInProject(<TiktokResearchSteps hasRounds onOpenScript={vi.fn()} />)

    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByText('O prompt aparece quando a rodada abrir.')).toBeInTheDocument()
  })

  it('opens the prompt to copy by hand when the clipboard refuses', async () => {
    const { user, writeText } = renderInProject(<TiktokResearchSteps hasRounds={false} onOpenScript={vi.fn()} />)
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(screen.getByRole('button', { name: 'Copiar prompt' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar')
    expect(screen.getByText('Ver prompt').closest('details')).toHaveAttribute('open')
    expect(screen.getByLabelText('Prompt da análise').textContent).toBe(NEW_PROMPT)
  })
})

describe('TiktokCopyPrompt', () => {
  it('is only the button and copies the prompt of the project', async () => {
    const { user, writeText, getText } = renderInProject(<TiktokCopyPrompt scriptVersion={2} label="Copiar o prompt da rodada nova" />)

    expect(getText()).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Copiar o prompt da rodada nova' }))

    expect(writeText).toHaveBeenCalledWith(NEW_PROMPT)
  })

  it('shows the prompt when the clipboard refuses', async () => {
    const { user, writeText, getText } = renderInProject(<TiktokCopyPrompt scriptVersion={2} label="Copiar o prompt da rodada nova" />)
    writeText.mockRejectedValue(new Error('denied'))

    await user.click(screen.getByRole('button', { name: 'Copiar o prompt da rodada nova' }))

    expect(await screen.findByRole('alert')).toBeInTheDocument()
    expect(getText()?.textContent).toBe(NEW_PROMPT)

    await user.click(screen.getByRole('button', { name: 'fechar' }))

    expect(getText()).toBeNull()
  })
})
