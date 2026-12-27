import { act, screen, waitFor, within } from '@testing-library/react'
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
  buildInstagramExternalPages,
} from '@/pages/instagram/utils/__tests__/instagram-factory'

const PROJECT_ID = 'p1'
const COLLECTION_ID = 'c1'
const PAGE_PATH = `/projects/${PROJECT_ID}/channels/instagram`

const collectionsRoute = `GET ${API_ROUTES.instagram.collections(PROJECT_ID)}`
const progressRoute = `GET ${API_ROUTES.instagram.collection(PROJECT_ID, COLLECTION_ID)}`
const linksRoute = `GET ${API_ROUTES.instagram.links(PROJECT_ID, COLLECTION_ID)}`
const externalPagesRoute = `GET ${API_ROUTES.instagram.externalPages(PROJECT_ID, COLLECTION_ID)}`
const UNSAVED_ANSWERS = { part: 'respostas', reason: 'sem resposta em 1.1 e 7.3' }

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
    [externalPagesRoute]: { body: buildInstagramExternalPages({ pages: [] }) },
  }
}

function buildSavedPages(count: number) {
  const [page] = buildInstagramExternalPages().pages
  const pages = Array.from({ length: count }, (_, index) => ({
    ...page,
    url: `https://example.com/${index}`,
  }))

  return buildInstagramExternalPages({ pages })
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

  it('should tell what each step does, what it delivers and when to move on', async () => {
    const { user } = renderSteps(buildRoutes(null))
    const first = await findStep('Etapa 1: Grok')
    const second = await findStep('Etapa 2: Claude Code')

    expect(
      first.getByText('Junta posts, marcações e criadores que só aparecem com login.'),
    ).toBeInTheDocument()
    expect(
      second.getByText(
        'Pesquisa fora do Instagram, assiste aos vídeos e responde às 27 perguntas.',
      ),
    ).toBeInTheDocument()

    const openDetails = async (step: typeof first) => {
      const toggle = step.getByRole('button', { name: /Ver prompt e detalhes/ })
      await user.click(toggle)
      return within(
        document.getElementById(toggle.getAttribute('aria-controls') ?? '') as HTMLElement,
      )
    }
    const readTerm = (details: typeof first, term: string) =>
      details.getByText(term).nextElementSibling

    const firstDetails = await openDetails(first)

    expect(readTerm(firstDetails, 'O que entrega')).toHaveTextContent(
      /^As contas e as hashtags confirmadas, os links de posts.*os criadores de cada tema\.$/,
    )

    const secondDetails = await openDetails(second)

    expect(readTerm(secondDetails, 'O que entrega')).toHaveTextContent(
      /^A pesquisa fora do Instagram.*as respostas, com o link de cada conclusão\.$/,
    )
    expect(readTerm(secondDetails, 'Passe à próxima quando')).toHaveTextContent(
      /^É a última\..*cole o mesmo prompt de novo até ele dizer que nada falta\.$/,
    )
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
    const first = await findStep('Etapa 1: Grok')

    await user.click(screen.getByRole('checkbox', { name: /Li o aviso/ }))
    await user.click(first.getByRole('button', { name: 'Copiar prompt 1' }))

    expect(writeText).toHaveBeenLastCalledWith(
      buildInstagramGrokPrompt({
        apiUrl: API_URL,
        projectId: PROJECT_ID,
        collection: { progress, links: buildInstagramCollectedLinks() },
      }),
    )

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
      within(details).getByText(/Só se ele não gravar.*até 5.*abaixo do prompt da etapa 2/),
    ).toBeInTheDocument()
    const moveOnWhen = within(details).getByText(/^Nada faltar, ou as 120 páginas do Grok/)
    expect(moveOnWhen).toHaveTextContent('copie o prompt de novo aqui e cole em uma conversa nova')
    expect(moveOnWhen).not.toHaveTextContent('"continue"')
    await user.click(screen.getByRole('checkbox', { name: /Li o aviso/ }))

    const grokPrompt = details.querySelector('pre')
    expect(grokPrompt).toHaveAttribute('aria-hidden', 'false')
    expect(grokPrompt?.textContent).toBe(
      buildInstagramGrokPrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
    )

    const second = await findStep('Etapa 2: Claude Code')
    const secondToggle = second.getByRole('button', { name: /Ver prompt e detalhes/ })
    await user.click(secondToggle)
    const secondDetails = document.getElementById(
      secondToggle.getAttribute('aria-controls') ?? '',
    ) as HTMLElement

    expect(secondDetails).not.toHaveClass('hidden')
    const claudePrompt = secondDetails.querySelector('pre')
    expect(claudePrompt).toHaveAttribute('aria-hidden', 'false')
    expect(claudePrompt?.textContent).toBe(
      buildInstagramClaudePrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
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
      first.getByText(
        'Falta no Grok: marcações — sem marcações; hashtags — sem hashtags; criadores — sem criadores e mais 1.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('temas: sem temas')).toBeInTheDocument()
  })

  it('should keep a long reason short on the card and whole in the details', async () => {
    const reason = `a aba do autor não abriu; ${'só havia fotos na hashtag; '.repeat(12)}fim.`
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps({
        status: InstagramStepStatus.HALF,
        sessions: 1,
        missing: [{ part: 'leitura do Grok', reason }],
      }),
    })
    renderSteps(buildRoutes(progress))
    const first = await findProgressStep('Etapa 1: Grok', /^1 sessão ·/)

    const shortReason = first.getByText(/^Falta no Grok: leitura do Grok — a aba do autor não abriu/)
    expect(shortReason).toHaveClass('line-clamp-3')
    expect(screen.getByRole('listitem')).toHaveTextContent(`leitura do Grok: ${reason}`)
  })

  it('should mark the first step as saved and the second one as next', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps(
        { status: InstagramStepStatus.DONE, sessions: 4 },
        {},
      ),
    })
    renderSteps(buildRoutes(progress))
    const first = await findProgressStep('Etapa 1: Grok', /^4 sessões ·/)
    const second = await findStep('Etapa 2: Claude Code')

    expect(first.getByText('✓ Gravou')).toBeInTheDocument()
    expect(first.getByText('Nada falta nesta etapa.')).toBeInTheDocument()
    expect(first.queryByText('É a próxima')).not.toBeInTheDocument()
    expect(second.getByText('É a próxima')).toBeInTheDocument()
    expect(second.queryByText('Parou no meio')).not.toBeInTheDocument()
    expect(second.queryByText(/Falta no Claude Code/)).not.toBeInTheDocument()
    expect(screen.queryByText('O que falta no Claude Code')).not.toBeInTheDocument()
    expect(
      await second.findByText(
        '0 sessões · 0 de 500 páginas do Instagram sem login · 0 de 100 páginas fora do Instagram',
      ),
    ).toBeInTheDocument()
  })

  it('should show the second step as stopped when only the answers are left', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps(
        { status: InstagramStepStatus.DONE, sessions: 4 },
        { status: InstagramStepStatus.HALF, sessions: 3, missing: [UNSAVED_ANSWERS] },
      ),
    })
    renderSteps(buildRoutes(progress))
    const second = await findProgressStep('Etapa 2: Claude Code', /^3 sessões ·/)

    expect(second.getByText('Parou no meio')).toBeInTheDocument()
    expect(second.getByText('É a próxima')).toBeInTheDocument()
    expect(second.getByText('Falta no Claude Code: respostas — sem resposta em 1.1 e 7.3.')).toBeInTheDocument()
    expect(second.queryByText(/O app ainda não guarda/)).not.toBeInTheDocument()
    expect(screen.getByText('respostas: sem resposta em 1.1 e 7.3')).toBeInTheDocument()
  })

  it.each([
    {
      firstStep: 'finished',
      first: { status: InstagramStepStatus.DONE, sessions: 4 },
      awaitingRead: 6,
      summary: '6 posts escolhidos ainda esperam leitura.',
      secondMarks: ['Parou no meio', 'É a próxima'],
    },
    {
      firstStep: 'stopped half way',
      first: { status: InstagramStepStatus.HALF, sessions: 1 },
      awaitingRead: 1,
      summary: '1 post escolhido ainda espera leitura.',
      secondMarks: ['Parou no meio'],
    },
    {
      firstStep: 'finished',
      first: { status: InstagramStepStatus.DONE, sessions: 4 },
      awaitingRead: 0,
      summary: null,
      secondMarks: ['Parou no meio', 'É a próxima'],
    },
    {
      firstStep: 'stopped half way',
      first: { status: InstagramStepStatus.HALF, sessions: 1 },
      awaitingRead: 0,
      summary: null,
      secondMarks: ['Parou no meio'],
    },
  ])(
    'should tell the second step apart with the first one $firstStep and $awaitingRead posts waiting to be read',
    async ({ first, awaitingRead, summary, secondMarks }) => {
      const progress = buildInstagramCollectionProgress({
        steps: buildSteps(first, {
          status: InstagramStepStatus.HALF,
          sessions: 3,
          missing: [UNSAVED_ANSWERS],
        }),
        posts: { total: 64, discarded: 0, partial: 0, awaitingRead },
      })
      renderSteps(buildRoutes(progress))
      const second = await findProgressStep('Etapa 2: Claude Code', /^3 sessões ·/)

      const shownMarks = ['Parou no meio', 'É a próxima'].filter(
        (mark) => second.queryByText(mark),
      )
      expect(shownMarks).toEqual(secondMarks)
      expect(second.queryByText(/ainda esperam? leitura/)?.textContent ?? null).toBe(summary)
    },
  )

  it.each([
    {
      list: 'holds more pages than the sessions listed',
      reply: { body: buildSavedPages(106) },
      external: '106 páginas fora do Instagram gravadas',
    },
    {
      list: 'is still loading',
      reply: () => new Promise<never>(() => {}),
      external: 'contando as páginas fora do Instagram',
    },
    {
      list: 'failed to load',
      reply: { status: 500, body: { error: { code: 'INTERNAL_ERROR', message: 'Falhou' } } },
      external: 'não foi possível contar as páginas fora do Instagram',
    },
  ])('should describe the pages outside Instagram when the list $list', async ({ reply, external }) => {
    const progress = buildInstagramCollectionProgress({ steps: buildSteps({}) })
    renderSteps({ ...buildRoutes(progress), [externalPagesRoute]: reply })
    const second = await findProgressStep('Etapa 2: Claude Code', /^0 sessões · 0 de 500/)

    expect(
      await second.findByText(
        `0 sessões · 0 de 500 páginas do Instagram sem login · ${external}`,
        {},
        { timeout: 4000 },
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
          missing: [{ part: 'vídeos', reason: 'a conversa acabou' }, UNSAVED_ANSWERS],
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
      await second.findByText(
        '2 sessões · 90 de 500 páginas do Instagram sem login · 12 de 100 páginas fora do Instagram',
      ),
    ).toBeInTheDocument()
    expect(
      second.getByText(
        'Falta no Claude Code: vídeos — a conversa acabou; respostas — sem resposta em 1.1 e 7.3.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('vídeos: a conversa acabou')).toBeInTheDocument()
    expect(screen.getByText('respostas: sem resposta em 1.1 e 7.3')).toBeInTheDocument()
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

  it('should keep the prompts on screen when reading the progress again fails', async () => {
    let isApiDown = false
    const progress = buildInstagramCollectionProgress()
    const { queryClient } = renderSteps({
      ...buildRoutes(progress),
      [progressRoute]: () => (isApiDown ? { status: 500 } : { body: progress }),
    })
    await screen.findAllByText(/^0 sessões ·/)

    isApiDown = true
    await act(async () => {
      await queryClient.refetchQueries()
      await new Promise((resolve) => setTimeout(resolve))
    })

    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Copiar prompt 2' })).toBeInTheDocument()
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
