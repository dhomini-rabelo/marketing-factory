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

const PANEL_NAME = 'Status da pesquisa e próximo passo'
const FIRST_CARD = '1 · Ler com a sua conta'
const SECOND_CARD = '2 · Assistir e analisar'

async function findStep(name: typeof FIRST_CARD | typeof SECOND_CARD) {
  return within(await screen.findByRole('group', { name }))
}

async function findProgressStep(name: typeof FIRST_CARD | typeof SECOND_CARD, usage: RegExp) {
  await screen.findByText(usage)
  return findStep(name)
}

describe('CollectionSteps', () => {
  it('should show both numbered cards and mark the first one as next without a collection', async () => {
    renderSteps(buildRoutes(null))

    const panel = within(await screen.findByRole('region', { name: PANEL_NAME }))
    const first = panel.getByRole('group', { name: FIRST_CARD })
    const second = panel.getByRole('group', { name: SECOND_CARD })

    expect(within(first).getByText('Cole no Grok.')).toBeVisible()
    expect(within(first).getByText('Não feito')).toBeInTheDocument()
    expect(within(first).getByText('Próximo passo')).toBeInTheDocument()
    expect(within(second).getByText('Cole no Claude Code.')).toBeVisible()
    expect(within(second).queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(screen.queryByText(/\d+ (sessão|sessões) ·/)).not.toBeInTheDocument()
  })

  it('should wait inside the panel, without cards, while the progress is loading', async () => {
    renderSteps({
      ...buildRoutes(buildInstagramCollectionProgress()),
      [progressRoute]: () => new Promise<never>(() => {}),
    })

    const loading = await screen.findByText('Carregando as etapas da coleta...')
    const panel = within(screen.getByRole('region', { name: PANEL_NAME }))
    expect(panel.getByRole('status')).toBe(loading)
    expect(panel.queryByRole('group')).not.toBeInTheDocument()
  })

  it('should tell what each step does, what it delivers and when to move on', async () => {
    const { user } = renderSteps(buildRoutes(null))
    const first = await findStep(FIRST_CARD)
    const second = await findStep(SECOND_CARD)
    const firstSummary = first.getByText('Junta posts, marcações e criadores que só aparecem com login.')
    const secondSummary = second.getByText(
      'Pesquisa fora do Instagram, assiste aos vídeos e responde às 27 perguntas.',
    )
    const readTerm = (step: typeof first, term: string) => step.getByText(term).nextElementSibling

    expect(firstSummary).not.toBeVisible()
    expect(secondSummary).not.toBeVisible()

    await user.click(first.getByText('Ver detalhes'))
    await user.click(second.getByText('Ver prompt'))

    expect(firstSummary).toBeVisible()
    expect(secondSummary).toBeVisible()
    expect(readTerm(first, 'O que entrega')).toHaveTextContent(
      /^As contas e as hashtags confirmadas, os links de posts.*os criadores de cada tema\.$/,
    )
    expect(readTerm(second, 'O que entrega')).toHaveTextContent(
      /^A pesquisa fora do Instagram.*as respostas, com o link de cada conclusão\.$/,
    )
    expect(readTerm(second, 'Passe à próxima quando')).toHaveTextContent(
      /^É a última\..*cole o mesmo prompt de novo até ele dizer que nada falta\.$/,
    )
    expect(second.getByText(/^Limites da coleta:/)).toBeVisible()
  })

  it('should only let the Grok prompt be read and copied after the warning is accepted', async () => {
    const { user } = renderSteps(buildRoutes(null))
    const writeText = mockClipboard()
    const first = await findStep(FIRST_CARD)
    const second = await findStep(SECOND_CARD)

    expect(first.getByText(/A Meta proíbe coleta automática/)).toBeVisible()
    expect(first.getByText(/pode ser restringida ou perdida/)).toBeVisible()
    expect(first.getByRole('button', { name: 'Marque o aviso para copiar o 1' })).toBeDisabled()
    expect(first.queryByLabelText('Prompt da etapa 1')).not.toBeInTheDocument()
    expect(second.getByRole('button', { name: 'Copiar prompt 2' })).toBeEnabled()

    await user.click(first.getByRole('checkbox', { name: /Li o aviso/ }))
    await user.click(first.getByRole('button', { name: 'Copiar prompt 1' }))

    expect(writeText).toHaveBeenLastCalledWith(
      buildInstagramGrokPrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
    )
    expect(first.getByText(/A Meta proíbe coleta automática/)).toBeVisible()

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
    const second = await findProgressStep(SECOND_CARD, /^0 sessões ·/)
    const first = await findStep(FIRST_CARD)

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

  it('should let each prompt and its notes be read before copying', async () => {
    const { user } = renderSteps(buildRoutes(null))
    const first = await findStep(FIRST_CARD)
    const second = await findStep(SECOND_CARD)

    await user.click(first.getByText('Ver detalhes'))

    expect(first.getByText('O que entrega')).toBeVisible()
    expect(first.getByText('Passe à próxima quando')).toBeVisible()
    expect(first.getByText(/Só se ele não gravar.*até 5.*abaixo do prompt da etapa 2/)).toBeVisible()
    const moveOnWhen = first.getByText(/^Nada faltar, ou as 120 páginas do Grok/)
    expect(moveOnWhen).toHaveTextContent('copie o prompt de novo aqui e cole em uma conversa nova')
    expect(moveOnWhen).not.toHaveTextContent('"continue"')

    await user.click(first.getByRole('checkbox', { name: /Li o aviso/ }))
    await user.click(first.getByText('Ver prompt'))

    const grokPrompt = first.getByLabelText('Prompt da etapa 1')
    expect(grokPrompt).toBeVisible()
    expect(grokPrompt.textContent).toBe(
      buildInstagramGrokPrompt({ apiUrl: API_URL, projectId: PROJECT_ID, collection: null }),
    )

    await user.click(second.getByText('Ver prompt'))

    const claudePrompt = second.getByLabelText('Prompt da etapa 2')
    expect(claudePrompt).toBeVisible()
    expect(claudePrompt.textContent).toBe(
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
    const { user } = renderSteps(buildRoutes(progress))
    const first = await findProgressStep(FIRST_CARD, /· 30 de 120/)

    expect(first.getByText('Parcial')).toBeInTheDocument()
    expect(first.getByText('Próximo passo')).toBeInTheDocument()
    expect(first.getByText('1 sessão · 30 de 120 páginas do Grok')).not.toBeVisible()
    for (const { part, reason } of missing) {
      expect(first.getByText(`${part}: ${reason}`)).not.toBeVisible()
    }

    await user.click(first.getByText('Ver detalhes'))

    expect(first.getByText('1 sessão · 30 de 120 páginas do Grok')).toBeVisible()
    for (const { part, reason } of missing) {
      expect(first.getByText(`${part}: ${reason}`)).toBeVisible()
    }
  })

  it('should keep a long reason whole in the notes', async () => {
    const reason = `a aba do autor não abriu; ${'só havia fotos na hashtag; '.repeat(12)}fim.`
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps({
        status: InstagramStepStatus.HALF,
        sessions: 1,
        missing: [{ part: 'leitura do Grok', reason }],
      }),
    })
    renderSteps(buildRoutes(progress))
    const first = await findProgressStep(FIRST_CARD, /^1 sessão ·/)

    expect(first.getByText(/^leitura do Grok:/).textContent).toBe(`leitura do Grok: ${reason}`)
  })

  it('should mark the first step as done and the second one as next', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps({ status: InstagramStepStatus.DONE, sessions: 4 }),
    })
    renderSteps(buildRoutes(progress))
    const first = await findProgressStep(FIRST_CARD, /^4 sessões ·/)
    const second = await findStep(SECOND_CARD)

    expect(first.getByText('Feito')).toBeInTheDocument()
    expect(first.queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(second.getByText('Próximo passo')).toBeInTheDocument()
    expect(second.queryByText('Parcial')).not.toBeInTheDocument()
    expect(screen.queryByText(/^O que falta no/)).not.toBeInTheDocument()
    expect(
      await second.findByText(
        '0 sessões · 0 de 500 páginas do Instagram sem login · 0 de 100 páginas fora do Instagram',
      ),
    ).toBeInTheDocument()
  })

  it('should show the second step as partial when only the answers are left', async () => {
    const progress = buildInstagramCollectionProgress({
      steps: buildSteps(
        { status: InstagramStepStatus.DONE, sessions: 4 },
        { status: InstagramStepStatus.HALF, sessions: 3, missing: [UNSAVED_ANSWERS] },
      ),
    })
    renderSteps(buildRoutes(progress))
    const second = await findProgressStep(SECOND_CARD, /^3 sessões ·/)

    expect(second.getByText('Parcial')).toBeInTheDocument()
    expect(second.getByText('Próximo passo')).toBeInTheDocument()
    expect(second.getByText('respostas: sem resposta em 1.1 e 7.3')).toBeInTheDocument()
    expect(second.queryByText(/O app ainda não guarda/)).not.toBeInTheDocument()
  })

  it.each([
    {
      firstStep: 'finished',
      first: { status: InstagramStepStatus.DONE, sessions: 4 },
      awaitingRead: 6,
      summary: '6 posts escolhidos ainda esperam leitura.',
      secondMarks: ['Parcial', 'Próximo passo'],
    },
    {
      firstStep: 'stopped half way',
      first: { status: InstagramStepStatus.HALF, sessions: 1 },
      awaitingRead: 1,
      summary: '1 post escolhido ainda espera leitura.',
      secondMarks: ['Parcial'],
    },
    {
      firstStep: 'finished',
      first: { status: InstagramStepStatus.DONE, sessions: 4 },
      awaitingRead: 0,
      summary: null,
      secondMarks: ['Parcial', 'Próximo passo'],
    },
    {
      firstStep: 'stopped half way',
      first: { status: InstagramStepStatus.HALF, sessions: 1 },
      awaitingRead: 0,
      summary: null,
      secondMarks: ['Parcial'],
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
      const { user } = renderSteps(buildRoutes(progress))
      const second = await findProgressStep(SECOND_CARD, /^3 sessões ·/)

      const shownMarks = ['Parcial', 'Próximo passo'].filter(
        (mark) => second.queryByText(mark),
      )
      expect(shownMarks).toEqual(secondMarks)
      expect(second.queryByText(/ainda esperam? leitura/)?.textContent ?? null).toBe(summary)
      await user.click(second.getByText('Ver prompt'))
      if (summary) expect(second.getByText(summary)).toBeVisible()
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
    const second = await findProgressStep(SECOND_CARD, /^0 sessões · 0 de 500/)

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
    const second = await findProgressStep(SECOND_CARD, /· 90 de 500/)

    expect(second.getByText('Parcial')).toBeInTheDocument()
    expect(second.getByText('Próximo passo')).toBeInTheDocument()
    expect(
      await second.findByText(
        '2 sessões · 90 de 500 páginas do Instagram sem login · 12 de 100 páginas fora do Instagram',
      ),
    ).toBeInTheDocument()
    expect(second.getByText('vídeos: a conversa acabou')).toBeInTheDocument()
    expect(second.getByText('respostas: sem resposta em 1.1 e 7.3')).toBeInTheDocument()
  })

  it('should mark both steps as done and none as next on a complete collection', async () => {
    const progress = buildInstagramCollectionProgress({
      status: InstagramCollectionStatus.COMPLETE,
      steps: buildSteps(
        { status: InstagramStepStatus.DONE, sessions: 4 },
        { status: InstagramStepStatus.DONE, sessions: 3 },
      ),
    })
    renderSteps(buildRoutes(progress))

    await waitFor(() => expect(screen.getAllByText('Feito')).toHaveLength(2))
    expect(screen.queryByText('Próximo passo')).not.toBeInTheDocument()
    expect(screen.queryByText(/^O que falta no/)).not.toBeInTheDocument()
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
    expect(screen.getByRole('region', { name: PANEL_NAME })).toContainElement(alert)
    expect(screen.queryByRole('button', { name: /Copiar prompt/ })).not.toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: 'Tentar de novo' }))

    expect(await screen.findByRole('button', { name: 'Copiar prompt 2' })).toBeInTheDocument()
  })
})
