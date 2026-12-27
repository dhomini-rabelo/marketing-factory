import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  XPersonPostAbout,
  type XRepresentative,
  type XRepresentativePost,
} from '@/api/models/x-competitor'
import {
  XCertainty,
  XConclusionChapter,
  XEvidenceKind,
} from '@/api/models/x-round-document'
import { buildFoundCompetitor, buildPost, NAME } from '@/pages/x/__tests__/x-competitor-fixtures'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  HEADLINE_CONCLUSION,
  buildRound,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'

function buildPersonPost(number: number, about: XPersonPostAbout | null): XRepresentativePost {
  return {
    ...buildPost(number, { text: `Post da pessoa ${number}` }),
    metrics: { views: 100, likes: number, replies: 0, reposts: 0, bookmarks: 0 },
    source: null,
    about,
    textTruncated: false,
    opened: null,
    repliesRead: null,
    whyItWorked: null,
    isThread: null,
  } as XRepresentativePost
}

const workPosts = [15, 14, 13, 12, 11].map((number) => buildPersonPost(number, null))
const personalPosts = [21, 22, 23, 24].map((number) =>
  buildPersonPost(number, XPersonPostAbout.OTHER),
)

const person = {
  handle: 'bia',
  name: 'Bia',
  url: 'https://x.com/bia',
  followers: 500,
  followersApproximate: false,
  posts: [...workPosts, ...personalPosts],
} as unknown as XRepresentative

const competitor = buildFoundCompetitor({ representatives: [person] })
const other = buildFoundCompetitor({ name: 'Fathom', representatives: [] })

const synthesis = buildSynthesis({
  conclusions: [
    HEADLINE_CONCLUSION,
    {
      title: 'Conclusão com prova',
      support: 'Apoio',
      chapter: XConclusionChapter.POSTS,
      certainty: XCertainty.MEDIUM,
      certaintyReason: 'Amostra pequena',
      limit: 'Limite',
      evidence: [{ kind: XEvidenceKind.POST, url: workPosts[4].url }],
    },
  ],
})

async function renderPeople(competitors = [competitor, other]) {
  const view = renderXRounds([buildRound({ competitors, synthesis })])
  const chapter = within(await screen.findByRole('region', { name: 'Pessoas' }))
  const work = () => within(chapter.getByRole('region', { name: `O que rendeu em ${NAME}` }))
  const personal = () =>
    within(chapter.getByRole('list', { name: 'Posts pessoais de Bia' })).getAllByRole('listitem')
  const workButtons = () => work().getAllByRole('button', { name: 'Detalhes do post de Bia' })

  return { ...view, chapter, personal, workButtons }
}

describe('posts das pessoas do X com mais de uma empresa', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(() => {
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView')
  })

  it('mostra o card da pessoa com 3 posts em cada lista e um botão com o total', async () => {
    const { chapter, personal, workButtons } = await renderPeople()

    expect(chapter.getByRole('listitem', { name: 'Bia' })).toBeVisible()
    expect(workButtons()).toHaveLength(3)
    expect(personal()).toHaveLength(3)
    expect(chapter.getByRole('button', { name: 'Ver os 5 posts' })).toBeVisible()
    expect(chapter.getByRole('button', { name: 'Ver os 4 posts' })).toBeVisible()
  })

  it('abre a lista inteira e foca o primeiro post que estava recolhido', async () => {
    const { chapter, personal, workButtons, user } = await renderPeople()

    await user.click(chapter.getByRole('button', { name: 'Ver os 5 posts' }))

    expect(workButtons()).toHaveLength(5)
    expect(document.activeElement).toBe(workButtons()[3].closest('tr'))
    expect(chapter.queryByRole('button', { name: 'Ver os 5 posts' })).not.toBeInTheDocument()

    await user.click(chapter.getByRole('button', { name: 'Ver os 4 posts' }))

    expect(personal()).toHaveLength(4)
    expect(document.activeElement).toBe(personal()[3])
  })

  it('não recolhe nada com uma empresa só', async () => {
    const { chapter, personal, workButtons } = await renderPeople([competitor])

    expect(workButtons()).toHaveLength(5)
    expect(personal()).toHaveLength(4)
    expect(chapter.queryByRole('button', { name: /Ver os \d+ posts/ })).not.toBeInTheDocument()
  })

  it('abre a lista e foca o post recolhido que uma prova aponta', async () => {
    const { chapter, workButtons, user } = await renderPeople()
    const card = within(screen.getByRole('article', { name: 'Conclusão com prova' }))

    await user.click(card.getByRole('button', { name: '1 prova' }))
    const proofs = within(card.getByRole('list', { name: 'Provas' }))
    await user.click(await proofs.findByRole('button'))

    expect(workButtons()).toHaveLength(5)
    expect(document.activeElement).toBe(workButtons()[4].closest('tr'))
    expect(chapter.queryByRole('button', { name: 'Ver os 5 posts' })).not.toBeInTheDocument()
  })
})
