import { screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { type XCompetitor, XStage, XStageStatus, XTool } from '@/api/models/x'
import {
  XAffiliationEvidenceType,
  XPostFormat,
  type XRepresentative,
  type XRepresentativePost,
  XRepresentativeSource,
} from '@/api/models/x-competitor'
import {
  type XConclusion,
  XEvidenceKind,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import { buildFoundCompetitor, NAME, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import { buildRound, buildStages, buildSynthesis } from '@/pages/x/__tests__/x-util-fixtures'

const SECTION = 'Quem fala pela empresa'

function buildPersonPost(number: number): XRepresentativePost {
  return {
    url: postUrl(number),
    publishedAt: '2026-11-10T12:00:00.000Z',
    text: `Post da pessoa ${number}`,
    textTruncated: false,
    format: XPostFormat.TEXT,
    metrics: { views: 100, likes: number, replies: 0, reposts: 0, bookmarks: 0 },
    metricsApproximate: false,
    source: null,
    about: null,
    textPt: null,
    theme: null,
    opening: null,
    language: null,
    isThread: null,
    video: null,
    opened: null,
    repliesRead: null,
    whyItWorked: null,
  }
}

function buildPerson(number: number, overrides: Partial<XRepresentative> = {}): XRepresentative {
  return {
    handle: `pessoa${number}`,
    name: `Pessoa ${number}`,
    url: `https://x.com/pessoa${number}`,
    role: 'Fundadora',
    followers: number * 100,
    followersApproximate: false,
    mainTopic: 'reuniões',
    evidenceType: XAffiliationEvidenceType.BIO,
    evidence: 'Founder @tldv',
    evidenceUrl: `https://x.com/pessoa${number}/status/9`,
    foundVia: XRepresentativeSource.READ_POSTS,
    roleType: null,
    reading: null,
    posts: [buildPersonPost(number * 10 + 1), buildPersonPost(number * 10 + 2)],
    ...overrides,
  }
}

async function open(overrides: Partial<XCompetitor> = {}) {
  const view = await openXCompetitor(buildFoundCompetitor(overrides))
  return { ...view, element: view.tab.getByRole('region', { name: SECTION }) }
}

function listRows(element: HTMLElement) {
  const list = within(element).getByRole('list', { name: 'Pessoas' })
  return Array.from(list.children) as HTMLElement[]
}

describe('quem fala pela empresa no X', () => {
  it('mostra a contagem e uma linha por pessoa, por seguidores, com a prova', async () => {
    const { element } = await open({
      representatives: [
        buildPerson(1),
        buildPerson(2, { followers: null, role: null, posts: [] }),
        buildPerson(3),
      ],
    })

    expect(within(element).getByRole('heading').textContent).toBe(`${SECTION} (3)`)
    const [first, second, last] = listRows(element)
    expect(first.textContent).toContain('Pessoa 3')
    expect(second.textContent).toContain('Pessoa 1')
    expect(last.textContent).toContain('cargo não mostrado')
    expect(last.textContent).toContain('Nenhum post sobre a empresa ou o mercado nos 12 meses')
    expect(last.textContent).toContain('Founder @tldv')
    expect(first.textContent).toContain('Melhor post: Post da pessoa 32')
    expect(within(first).getByRole('link', { name: '@pessoa3' }).getAttribute('href')).toBe(
      'https://x.com/pessoa3',
    )
    expect(element.textContent).not.toContain('pode haver mais')
  })

  it('põe as pessoas em tabela, com as interações do melhor post', async () => {
    const withoutLikes = buildPersonPost(21)
    const { element } = await open({
      representatives: [
        buildPerson(1, { posts: [] }),
        buildPerson(2, {
          posts: [{ ...withoutLikes, metrics: { ...withoutLikes.metrics, likes: null } }],
        }),
        buildPerson(3),
      ],
    })
    const [first, second, last] = listRows(element)

    for (const column of ['Pessoa', 'Assunto', 'Melhor post', 'Interações']) {
      expect(within(element).getByText(column)).toBeInTheDocument()
    }

    expect(first.textContent).toContain('Assunto: reuniões')
    expect(first.textContent).toContain('Interações: 32')
    expect(second.textContent).toContain('Interações: não mostrado')
    expect(last.textContent).toContain('Interações: não mostrado')
  })

  it('abre e fecha a prova na própria linha da pessoa', async () => {
    const { element, user } = await open({ representatives: [buildPerson(1)] })
    const [row] = listRows(element)
    const toggle = within(row).getByRole('button', { name: 'Pessoa 1' })
    const proof = within(row).getByText('Founder @tldv')

    expect(row.querySelector('summary')).toBeNull()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(proof).not.toBeVisible()

    await user.click(within(row).getByText('reuniões'))

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(proof).toBeVisible()

    toggle.focus()
    await user.keyboard('{Enter}')

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(proof).not.toBeVisible()

    await user.click(within(row).getByRole('link', { name: '@pessoa1' }))

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
  })

  it('avisa que o teto de 10 foi atingido', async () => {
    const { element } = await open({
      representatives: Array.from({ length: 10 }, (_, index) => buildPerson(index + 1)),
    })

    expect(element.textContent).toContain('Teto de 10 atingido: pode haver mais')
    expect(listRows(element)).toHaveLength(10)
  })

  it('mostra como se procurou quando não há ninguém', async () => {
    const { element } = await open({
      representativeSearch: { queries: ['tldv founder'], profilesOpened: 7 },
    })

    expect(element.textContent).toContain('Nenhuma pessoa com vínculo comprovado')
    expect(element.textContent).toContain('tldv founder')
    expect(element.textContent).toContain('Perfis abertos: 7')
    expect(element.textContent).not.toContain('não terminou')
  })

  it('diz que a procura não terminou, acima do que houver', async () => {
    const { element } = await open({
      stages: buildStages(XStageStatus.DONE, { [XStage.PEOPLE]: XStageStatus.INTERRUPTED }),
      representatives: [buildPerson(1)],
    })

    expect(element.textContent).toContain('A procura por pessoas não terminou')
    expect(listRows(element)).toHaveLength(1)
    expect(element.textContent).not.toContain('Nenhuma pessoa')
  })

  it('na amostra antiga diz que a procura não fazia parte da leitura', async () => {
    const competitor = buildFoundCompetitor({
      stages: buildStages(XStageStatus.DONE, { [XStage.PEOPLE]: XStageStatus.NOT_STARTED }),
    })
    const view = await openXCompetitor(competitor, {}, { tool: XTool.CLAUDE_CODE })
    const element = view.tab.getByRole('region', { name: SECTION })

    expect(within(element).getAllByText('não fazia parte desta leitura')).toHaveLength(1)
    expect(element.textContent).not.toContain('não terminou')
  })

  it('abre a pessoa quando a prova leva a um post dela', async () => {
    const competitor = buildFoundCompetitor({ representatives: [buildPerson(1)] })
    const conclusion: XConclusion = {
      title: 'Pessoas falam',
      support: 'Publicam',
      chapter: XConclusionChapter.POSTS,
      certainty: XCertainty.MEDIUM,
      certaintyReason: 'Amostra pequena',
      limit: 'Amostra pequena',
      evidence: [{ kind: XEvidenceKind.POST, url: postUrl(11) }],
    }
    const synthesis = buildSynthesis({ conclusions: [conclusion] })
    const { user } = renderXRounds([buildRound({ competitors: [competitor], synthesis })])

    const card = within(await screen.findByRole('article', { name: 'Pessoas falam' }))
    await user.click(card.getByText('Posts, sinais e limite'))
    await user.click(card.getByRole('button', { name: /Post da pessoa 11/ }))

    const tab = screen.getByRole('region', { name: NAME })
    const post = within(tab).getByText('Post da pessoa 11', { selector: 'blockquote p' })
    const target = post.closest('li') as HTMLElement
    const toggle = within(tab).getByRole('button', { name: 'Pessoa 1' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(target).toBeVisible()
    expect(document.activeElement).toBe(target)

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(target).not.toBeVisible()
  })
})
