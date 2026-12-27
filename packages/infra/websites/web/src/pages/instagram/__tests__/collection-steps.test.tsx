import { screen, waitFor, within } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import {
  InstagramCollectionStatus,
  type InstagramCollectionProgress,
  InstagramStepStatus,
} from '@/api/models/instagram'
import { API_ROUTES } from '@/api/routes'
import { mockApi, type MockRoutes } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { API_URL } from '@/core/config'
import { buildInstagramClaudePrompt } from '@/layout/utils/prompts/build-instagram-claude-prompt'
import { buildInstagramGrokPrompt } from '@/layout/utils/prompts/build-instagram-grok-prompt'
import { CollectionSteps } from '@/pages/instagram/components/collection-steps/collection-steps'
import {
  buildInstagramCollectedLinks,
  buildInstagramCollectionProgress,
  buildInstagramCollectionSummary,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const COLLECTION_ID = 'c1'
const PAGE_PATH = `/projects/${PROJECT_ID}/channels/instagram`

const collectionsRoute = `GET ${API_ROUTES.instagram.collections(PROJECT_ID)}`
const progressRoute = `GET ${API_ROUTES.instagram.collection(PROJECT_ID, COLLECTION_ID)}`
const linksRoute = `GET ${API_ROUTES.instagram.links(PROJECT_ID, COLLECTION_ID)}`

type StepInput = Partial<InstagramCollectionProgress['steps'][number]>

function buildSteps(
  first: StepInput,
  second: StepInput = {},
): InstagramCollectionProgress['steps'] {
  return [first, second].map((input, index) => ({
    step: index + 1,
    status: InstagramStepStatus.NOT_STARTED,
    sessions: 0,
    missing: [],
    ...input,
  }))
}

function buildRoutes(progress: InstagramCollectionProgress | null): MockRoutes {
  if (!progress) return { [collectionsRoute]: { body: { collections: [] } } }

  return {
    [collectionsRoute]: {
      body: { collections: [buildInstagramCollectionSummary({ id: COLLECTION_ID })] },
    },
    [progressRoute]: { body: progress },
    [linksRoute]: { body: buildInstagramCollectedLinks() },
  }
}

function renderSteps(routes: MockRoutes) {
  mockApi(routes)
  return renderWithProviders(
    <Routes>
      <Route path="/projects/:projectId/channels/instagram" element={<CollectionSteps />} />
    </Routes>,
    { initialEntry: PAGE_PATH },
  )
}

function mockClipboard() {
  const writeText = vi.fn().mockResolvedValue(undefined)
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return writeText
}

async function findStep(name: 'Etapa 1: Grok' | 'Etapa 2: Claude Code') {
  return within(await screen.findByRole('region', { name }))
}

async function findProgressStep(name: 'Etapa 1: Grok' | 'Etapa 2: Claude Code', usage: RegExp) {
  await screen.findByText(usage)
  return findStep(name)
}

describe('CollectionSteps', () => {
  it('should show both numbered steps side by side and mark the first one as next without a collection', async () => {
    renderSteps(buildRoutes(null))

    const group = within(await screen.findByRole('group', { name: 'Etapas da coleta' }))
    const [first, second] = group.getAllByRole('region')

    expect(first).toHaveAccessibleName('Etapa 1: Grok')
    expect(second).toHaveAccessibleName('Etapa 2: Claude Code')
    expect(within(first).getByText('Cole no Grok')).toBeInTheDocument()
    expect(within(first).getByText('É a próxima')).toBeInTheDocument()
    expect(within(second).getByText('Cole no Claude Code')).toBeInTheDocument()
    expect(within(second).queryByText('É a próxima')).not.toBeInTheDocument()
    expect(screen.queryByText(/\d+ (sessão|sessões) ·/)).not.toBeInTheDocument()
  })

  it('should only let the Grok prompt be copied after the warning is accepted', async () => {
    const { user } = renderSteps(buildRoutes(null))
    const writeText = mockClipboard()
    const first = await findStep('Etapa 1: Grok')
    const second = await findStep('Etapa 2: Claude Code')

    expect(screen.getByText(/a Meta proíbe coleta automática/)).toBeInTheDocument()
    expect(screen.getByText(/pode ser restringida ou perdida/)).toBeInTheDocument()
    expect(first.getByRole('button', { name: 'Marque o aviso para copiar o 1' })).toBeDisabled()
    expect(second.getByRole('button', { name: 'Copiar prompt 2' })).toBeEnabled()

    await user.click(screen.getByRole('checkbox', { name: /Li o aviso/ }))
    await user.click(first.getByRole('button', { name: 'Copiar prompt 1' }))

    expect(writeText).toHaveBeenLastCalledWith(
      buildInstagramGrokPrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
    )

    await user.click(second.getByRole('button', { name: 'Copiar prompt 2' }))

    expect(writeText).toHaveBeenLastCalledWith(
      buildInstagramClaudePrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
    )
  })

  it('should copy the prompts built with the open collection', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps({ status: InstagramStepStatus.HALF, sessions: 1 }),
    })
    const { user } = renderSteps(buildRoutes(progress))
    const writeText = mockClipboard()
    const second = await findProgressStep('Etapa 2: Claude Code', /^0 sessões ·/)

    await user.click(second.getByRole('button', { name: 'Copiar prompt 2' }))

    expect(writeText).toHaveBeenLastCalledWith(
      buildInstagramClaudePrompt({
        apiUrl: API_URL,
        projectId: PROJECT_ID,
        collection: { progress, links: buildInstagramCollectedLinks() },
      }),
    )
  })

  it('should let each prompt and its details be read before copying', async () => {
    const { user } = renderSteps(buildRoutes(null))
    const first = await findStep('Etapa 1: Grok')
    const toggle = first.getByRole('button', { name: /Ver prompt e detalhes/ })
    const details = document.getElementById(
      toggle.getAttribute('aria-controls') ?? '',
    ) as HTMLElement

    expect(details).toHaveClass('hidden')

    await user.click(toggle)

    expect(details).not.toHaveClass('hidden')
    expect(within(details).getByText('O que entrega')).toBeInTheDocument()
    expect(within(details).getByText('Passe à próxima quando')).toBeInTheDocument()
    expect(
      within(details).getByText(/Só se ele não gravar.*até 4.*abaixo do prompt da etapa 2/),
    ).toBeInTheDocument()
    const moveOnWhen = within(details).getByText(/^Nada faltar, ou as 120 páginas do Grok/)
    expect(moveOnWhen).toHaveTextContent('copie o prompt de novo aqui e cole em uma conversa nova')
    expect(moveOnWhen).not.toHaveTextContent('"continue"')
    expect(details.querySelector('pre')?.textContent).toBe(
      buildInstagramGrokPrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
    )
  })

  it('should show sessions, pages and what is missing when the first step stopped half way', async () => {
    const missing = ['marcações', 'hashtags', 'criadores', 'temas'].map((part) => ({
      part,
      reason: `sem ${part}`,
    }))
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps({ status: InstagramStepStatus.HALF, sessions: 1, missing }),
      pages: {
        grok: { used: 30, limit: 120 },
        claudeInstagram: { used: 0, limit: 500 },
        external: { used: 0, limit: 100 },
      },
    })
    renderSteps(buildRoutes(progress))
    const first = await findProgressStep('Etapa 1: Grok', /· 30 de 120/)

    expect(first.getByText('Parou no meio')).toBeInTheDocument()
    expect(first.getByText('É a próxima')).toBeInTheDocument()
    expect(first.getByText('1 sessão · 30 de 120 páginas do Grok')).toBeInTheDocument()
    expect(
      first.getByText('Falta no Grok: marcações, hashtags, criadores e mais 1.'),
    ).toBeInTheDocument()
    expect(screen.getByText('temas: sem temas')).toBeInTheDocument()
  })

  it('should mark the first step as saved and the second one as next', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps({ status: InstagramStepStatus.DONE, sessions: 4 }),
    })
    renderSteps(buildRoutes(progress))
    const first = await findProgressStep('Etapa 1: Grok', /^4 sessões ·/)
    const second = await findStep('Etapa 2: Claude Code')

    expect(first.getByText('✓ Gravou')).toBeInTheDocument()
    expect(first.getByText('Nada falta nesta etapa.')).toBeInTheDocument()
    expect(first.queryByText('É a próxima')).not.toBeInTheDocument()
    expect(second.getByText('É a próxima')).toBeInTheDocument()
    expect(second.queryByText('Parou no meio')).not.toBeInTheDocument()
    expect(
      second.getByText(
        '0 sessões · 0 de 500 páginas sem login · 0 de 100 páginas fora do Instagram',
      ),
    ).toBeInTheDocument()
  })

  it('should show what the second step still has to do on a partial collection', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps(
        { status: InstagramStepStatus.DONE, sessions: 4 },
        {
          status: InstagramStepStatus.HALF,
          sessions: 2,
          missing: [{ part: 'vídeos', reason: 'a conversa acabou' }],
        },
      ),
      pages: {
        grok: { used: 118, limit: 120 },
        claudeInstagram: { used: 90, limit: 500 },
        external: { used: 12, limit: 100 },
      },
    })
    renderSteps(buildRoutes(progress))
    const second = await findProgressStep('Etapa 2: Claude Code', /· 90 de 500/)

    expect(second.getByText('Parou no meio')).toBeInTheDocument()
    expect(second.getByText('É a próxima')).toBeInTheDocument()
    expect(
      second.getByText(
        '2 sessões · 90 de 500 páginas sem login · 12 de 100 páginas fora do Instagram',
      ),
    ).toBeInTheDocument()
    expect(second.getByText('Falta no Claude Code: vídeos.')).toBeInTheDocument()
  })

  it('should mark both steps as saved and none as next on a complete collection', async () => {
    const progress = buildInstagramCollectionProgress({
      status: InstagramCollectionStatus.COMPLETE,
      steps: buildSteps(
        { status: InstagramStepStatus.DONE, sessions: 4 },
        { status: InstagramStepStatus.DONE, sessions: 3 },
      ),
    })
    renderSteps(buildRoutes(progress))

    await waitFor(() => expect(screen.getAllByText('✓ Gravou')).toHaveLength(2))
    expect(screen.queryByText('É a próxima')).not.toBeInTheDocument()
    expect(screen.getAllByText('Nada falta nesta etapa.')).toHaveLength(2)
  })

  it('should offer to try again instead of a prompt when the progress cannot be loaded', async () => {
    let attempts = 0
    const { user } = renderSteps({
      ...buildRoutes(buildInstagramCollectionProgress()),
      [progressRoute]: () => {
        attempts += 1
        return attempts === 1 ? { status: 500 } : { body: buildInstagramCollectionProgress() }
      },
    })

    const alert = await screen.findByRole('alert')
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('button', { name: 'Copiar prompt 2' })).toBeInTheDocument()
  })
})
