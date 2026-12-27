import { screen, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type XCompetitor, XStage, XStageStatus, XTool } from '@/api/models/x'
import {
  XAffiliationEvidenceType,
  XPersonPostAbout,
  XPersonPostSource,
  XPostFormat,
  type XRepresentative,
  type XRepresentativePost,
  XRepresentativeSource,
  XRoleType,
} from '@/api/models/x-competitor'
import { type XIndicator, XIndicatorNote } from '@/api/models/x-indicators'
import {
  type XConclusion,
  XEvidenceKind,
  XCertainty,
  XConclusionChapter,
} from '@/api/models/x-round-document'
import { buildFoundCompetitor, NAME, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { renderXRounds } from '@/pages/x/__tests__/x-render-page'
import {
  HEADLINE_CONCLUSION,
  buildIndicator,
  buildRound,
  buildStages,
  buildSynthesis,
} from '@/pages/x/__tests__/x-util-fixtures'
import { X_ABOUT_LABELS } from '@/pages/x/utils/x-people'

const SECTION = 'Quem fala pela empresa'
const BLOCKS = [
  'Marca ou pessoa',
  'Quem são',
  'Sobre o que falam, por papel',
  'O que rendeu',
  'Como a pessoa trata a empresa',
  'Procuramos e não achamos',
]

function buildPersonPost(
  number: number,
  overrides: Partial<XRepresentativePost> = {},
): XRepresentativePost {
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
    ...overrides,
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

async function open(overrides: Partial<XCompetitor> = {}, indicators: XIndicator[] = []) {
  const view = await openXCompetitor(buildFoundCompetitor(overrides), { indicators })
  return { ...view, element: view.tab.getByRole('region', { name: SECTION }) }
}

function table(element: HTMLElement, name: string) {
  return within(within(element).getByRole('region', { name }))
}

function rowOf(element: HTMLElement, name: string, text: string) {
  return table(element, name).getByText(text, { exact: false }).closest('tr') as HTMLElement
}

function cellTexts(row: HTMLElement) {
  return Array.from(row.children, (cell) => cell.textContent)
}

function listCards(element: HTMLElement) {
  const list = within(element).getByRole('list', { name: `Pessoas de ${NAME}` })
  return Array.from(list.children) as HTMLElement[]
}

function personIndicator(path: string, overrides: Partial<XIndicator>): XIndicator {
  return buildIndicator({
    key: `competitor/${encodeURIComponent(NAME)}/people/pessoa1/${path}`,
    ...overrides,
  })
}

function accountIndicator(path: string, value: number): XIndicator {
  return buildIndicator({ key: `competitor/${encodeURIComponent(NAME)}/${path}`, value })
}

const MEDIANS = [
  accountIndicator('medianViews', 1000),
  accountIndicator('medianInteractions', 40),
  personIndicator('medianViews', { value: 500, sample: 12 }),
  personIndicator('medianInteractions', { value: 20, sample: 12 }),
]

describe('quem fala pela empresa no X', () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn()
  })

  afterEach(() => {
    delete (Element.prototype as { scrollIntoView?: unknown }).scrollIntoView
  })

  it('mostra os seis blocos, a contagem e um card por pessoa, por seguidores, com a prova', async () => {
    const { element } = await open({
      representatives: [
        buildPerson(1),
        buildPerson(2, { followers: null, role: null, posts: [] }),
        buildPerson(3),
      ],
    })

    expect(
      within(element).getByRole('heading', { name: `${SECTION} (3)` }),
    ).toBeInTheDocument()
    for (const block of BLOCKS) {
      expect(within(element).getByRole('heading', { name: block })).toBeInTheDocument()
    }
    const [first, second, last] = listCards(element)
    expect(first.textContent).toContain('Pessoa 3')
    expect(first.textContent).toContain('seguidores: 300')
    expect(first.textContent).toContain('Assunto principal: reuniões')
    expect(first.textContent).toContain('Post da pessoa 32')
    expect(second.textContent).toContain('Pessoa 1')
    expect(last.textContent).toContain('cargo não mostrado')
    expect(last.textContent).toContain('papel não conferido')
    expect(last.textContent).toContain('seguidores: não mostrado')
    expect(last.textContent).toContain('Nenhum post sobre a empresa ou o mercado nos 12 meses')
    expect(within(last).getByText('Founder @tldv')).toBeVisible()
    expect(within(first).getByRole('link', { name: '@pessoa3' }).getAttribute('href')).toBe(
      'https://x.com/pessoa3',
    )
    expect(element.textContent).not.toContain('pode haver mais')
  })

  it.each([
    [XIndicatorNote.FEW_POSTS, 'menos de 8 posts originais de um dos lados'],
    [XIndicatorNote.NOT_CALCULATED, 'a mediana da conta oficial é zero ou não foi calculada'],
    [XIndicatorNote.NOT_SHOWN, 'o X não mostrou os números'],
  ])('sem a comparação (%s), a linha explica a falta e mantém os números', async (note, why) => {
    const { element, user } = await open({ representatives: [buildPerson(1)] }, [
      ...MEDIANS,
      personIndicator('versusBrand/views', { value: null, note }),
      personIndicator('versusBrand/interactions', { value: null, note }),
    ])
    const accounts = `Marca ou pessoa em ${NAME}`
    const person = rowOf(element, accounts, '@pessoa1')

    expect(person.textContent).toContain(`Não dá para comparar: ${why}.`)
    expect(cellTexts(person)).toEqual(
      expect.arrayContaining(['100', '500', '20', '12 posts']),
    )
    expect(cellTexts(table(element, accounts).getByText(/^Conta oficial/).closest('tr') as HTMLElement)).toEqual(
      expect.arrayContaining(['1.000', '40']),
    )
    expect(element.textContent).toContain('A diferença não prova causa')

    await user.click(within(person).getByRole('button', { name: 'comparar' }))

    const [views] = (person.nextElementSibling as HTMLElement).querySelectorAll('dd')
    expect(views.textContent).toBe('Pessoa 1: 500 · conta oficial: 1.000')
  })

  it('compara o que dá e explica só o lado que falta', async () => {
    const { element } = await open({ representatives: [buildPerson(1)] }, [
      ...MEDIANS,
      personIndicator('versusBrand/views', { value: 3 }),
      personIndicator('versusBrand/interactions', {
        value: null,
        note: XIndicatorNote.NOT_SHOWN,
      }),
    ])
    const person = rowOf(element, `Marca ou pessoa em ${NAME}`, '@pessoa1')

    expect(person.textContent).toContain('Visualizações: 3')
    expect(person.textContent).toContain(
      'Interações: Não dá para comparar: o X não mostrou os números.',
    )
  })

  it('conta os temas por papel', async () => {
    const themed = (number: number, theme: string | null) => buildPersonPost(number, { theme })
    const { element } = await open({
      representatives: [
        buildPerson(1, {
          roleType: XRoleType.FOUNDER,
          posts: [themed(11, 'atas'), themed(12, 'atas'), themed(13, 'vendas')],
        }),
        buildPerson(2, { posts: [themed(21, 'vendas'), themed(22, null)] }),
      ],
    })
    const themes = table(element, 'Temas por papel')

    expect(themes.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Papel',
      'atas',
      'vendas',
      'sem tema',
    ])
    const [, founder, unchecked] = themes.getAllByRole('row')
    expect(cellTexts(founder)).toEqual(['fundador', '2', '1', '0'])
    expect(cellTexts(unchecked)).toEqual(['papel não conferido', '0', '1', '1'])
  })

  it('põe o que rendeu em tabela por interações, e diz quando o número não foi mostrado', async () => {
    const hidden = buildPersonPost(21)
    const { element } = await open({
      representatives: [
        buildPerson(1),
        buildPerson(2, {
          posts: [{ ...hidden, metrics: { ...hidden.metrics, likes: null } }],
        }),
        buildPerson(3),
      ],
    })
    const posts = table(element, `O que rendeu em ${NAME}`)
    const rows = posts.getAllByRole('button').map((button) => button.closest('tr') as HTMLElement)

    expect(posts.getAllByRole('columnheader').map((cell) => cell.textContent)).toEqual([
      'Quem',
      'Post',
      'Data',
      'Formato',
      'Visualizações',
      'Interações',
      'Abrir',
    ])
    expect(rows.map((row) => cellTexts(row)[5])).toEqual([
      'Interações: 32',
      'Interações: 31',
      'Interações: 12',
      'Interações: 11',
      'Interações: não mostrado',
    ])
  })

  it('abre e fecha os detalhes do post na própria linha', async () => {
    const { element, user } = await open({
      representatives: [
        buildPerson(1, {
          posts: [buildPersonPost(11, { whyItWorked: 'Abre com uma pergunta' })],
        }),
      ],
    })
    const posts = table(element, `O que rendeu em ${NAME}`)
    const toggle = posts.getByRole('button', { name: 'Detalhes do post de Pessoa 1' })
    const why = posts.getByText('Abre com uma pergunta')

    expect(element.querySelector('summary')).toBeNull()
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(why).not.toBeVisible()

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(why).toBeVisible()
    expect(posts.getByText('Nenhuma resposta guardada deste post')).toBeVisible()

    toggle.focus()
    await user.keyboard('{Enter}')

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(why).not.toBeVisible()
  })

  it('diz nos detalhes se a coleta abriu o post', async () => {
    const { element, user } = await open({
      representatives: [buildPerson(1, { posts: [buildPersonPost(11, { opened: true })] })],
    })
    const posts = table(element, `O que rendeu em ${NAME}`)

    await user.click(posts.getByRole('button', { name: 'Detalhes do post de Pessoa 1' }))

    expect(posts.getByText(/Post aberto pela coleta/)).toBeVisible()
  })

  it('empilha cada post que rendeu no celular, com o texto na largura toda', async () => {
    const { element, user } = await open({
      representatives: [buildPerson(1, { posts: [buildPersonPost(11)] })],
    })
    const region = within(element).getByRole('region', { name: `O que rendeu em ${NAME}` })
    const toggle = within(region).getByRole('button', { name: 'Detalhes do post de Pessoa 1' })
    const row = toggle.closest('tr') as HTMLElement

    expect(region.querySelector('table')).toHaveClass('max-sm:block', 'max-sm:min-w-0')
    expect(region.querySelector('thead')).toHaveClass('max-sm:sr-only')
    for (const label of ['Data:', 'Formato:', 'Visualizações:', 'Interações:']) {
      expect(within(row).getByText(label)).toHaveClass('sm:hidden')
    }
    expect(row).toHaveClass('max-sm:grid')
    expect(row.children[1]).toHaveClass('max-sm:col-span-2', 'max-sm:max-w-none')
    expect(row.nextElementSibling).not.toHaveClass('max-sm:block')

    await user.click(toggle)

    expect(row.nextElementSibling).toHaveClass('max-sm:block')
  })

  it('conta como cada pessoa trata a empresa', async () => {
    const recent = buildPersonPost(11, {
      source: XPersonPostSource.RECENT,
      about: XPersonPostAbout.COMPANY,
    })
    const counts = Object.values(XPersonPostAbout).map((about, index) =>
      personIndicator(`about/${about}`, { value: index + 4 }),
    )
    const { element } = await open(
      { representatives: [buildPerson(1, { posts: [recent] }), buildPerson(2)] },
      counts,
    )
    const about = `Assunto dos posts em ${NAME}`

    const labels = Object.values(XPersonPostAbout).map((value) => `${X_ABOUT_LABELS[value]}: `)

    expect(cellTexts(rowOf(element, about, 'Pessoa 1'))).toEqual([
      'Pessoa 1',
      `${labels[0]}4`,
      `${labels[1]}5`,
      `${labels[2]}6`,
      `${labels[3]}7`,
    ])
    expect(rowOf(element, about, 'Pessoa 2').textContent).toContain(
      'sem posts recentes classificados',
    )
  })

  it('empilha no celular como cada pessoa trata a empresa', async () => {
    const recent = buildPersonPost(11, {
      source: XPersonPostSource.RECENT,
      about: XPersonPostAbout.COMPANY,
    })
    const { element } = await open({
      representatives: [buildPerson(1, { posts: [recent] }), buildPerson(2)],
    })
    const about = `Assunto dos posts em ${NAME}`
    const region = within(element).getByRole('region', { name: about })
    const row = rowOf(element, about, 'Pessoa 1')

    expect(region.querySelector('table')).toHaveClass('max-sm:block', 'max-sm:min-w-0')
    expect(region.querySelector('thead')).toHaveClass('max-sm:sr-only')
    expect(row).toHaveClass('max-sm:grid', 'max-sm:grid-cols-2')
    for (const value of Object.values(XPersonPostAbout)) {
      expect(within(row).getByText(`${X_ABOUT_LABELS[value]}:`)).toHaveClass('sm:hidden')
    }
    expect(rowOf(element, about, 'Pessoa 2').lastElementChild).toHaveClass('max-sm:col-span-2')
  })

  it('mostra o post pessoal sem texto e sem botão, fora do que rendeu', async () => {
    const personal = buildPersonPost(19, { text: '', about: XPersonPostAbout.OTHER })
    const { element } = await open({
      representatives: [buildPerson(1, { posts: [buildPersonPost(11), personal] })],
    })
    const list = within(element).getByRole('list', { name: 'Posts pessoais de Pessoa 1' })
    const work = within(element).getByRole('region', { name: `O que rendeu em ${NAME}` })

    expect(list.textContent).toContain('Post pessoal, sem texto guardado')
    expect(within(list).queryByRole('button')).toBeNull()
    expect(list.querySelector('blockquote')).toBeNull()
    expect(within(work).getAllByRole('button')).toHaveLength(1)
    expect(work.innerHTML).not.toContain(personal.url)
  })

  it('avisa que o teto de 10 foi atingido', async () => {
    const { element } = await open({
      representatives: Array.from({ length: 10 }, (_, index) => buildPerson(index + 1)),
    })

    expect(element.textContent).toContain('Teto de 10 atingido: pode haver mais')
    expect(listCards(element)).toHaveLength(10)
  })

  it('mostra como se procurou, com ou sem gente achada', async () => {
    const search = { queries: ['tldv founder'], profilesOpened: 7 }
    const { element } = await open({
      representativeSearch: search,
      representatives: [buildPerson(1)],
    })

    expect(element.textContent).toContain(`Como procuramos em ${NAME}`)
    expect(element.textContent).toContain('tldv founder')
    expect(element.textContent).toContain('Perfis abertos: 7')
    const card = within(element).getByText('Perfis abertos: 7').closest('.bg-card') as HTMLElement
    expect(card).toHaveClass('rounded-3', 'shadow-1')
    expect(card).toContainElement(within(element).getByText(`Como procuramos em ${NAME}`))
  })

  it('mostra como se procurou quando não há ninguém', async () => {
    const { element } = await open({
      representativeSearch: { queries: ['tldv founder'], profilesOpened: 7 },
    })

    expect(
      within(element).getByRole('heading', { name: `${SECTION} (0)` }),
    ).toBeInTheDocument()
    expect(element.textContent).toContain('Nenhuma pessoa com vínculo comprovado')
    expect(element.textContent).toContain('tldv founder')
    expect(element.textContent).toContain('Perfis abertos: 7')
    expect(element.textContent).not.toContain('não terminou')
  })

  it('diz que a procura não começou, e nunca que não há ninguém', async () => {
    const { element, tab } = await open({
      stages: buildStages(XStageStatus.DONE, { [XStage.PEOPLE]: XStageStatus.NOT_STARTED }),
      limits: {
        postsSeen: 0,
        notes: null,
        missing: [{ field: 'representatives', reason: 'Ninguém encontrado.' }],
      },
    })

    expect(element.textContent).toContain(`A procura por pessoas de ${NAME} ainda não começou.`)
    expect(within(element).getByRole('heading', { name: SECTION })).toBeInTheDocument()
    expect(element.textContent).not.toContain('(0)')
    expect(element.textContent).not.toContain('Perfis abertos')
    expect(tab.getByRole('button', { name: /^Pessoas/ }).textContent).not.toContain('(')
    const chapter = screen.getByRole('region', { name: 'Pessoas' })
    expect(chapter.textContent).toContain('ainda não começou')
    for (const region of [chapter, element]) {
      expect(region.textContent).not.toContain('Nenhuma pessoa')
      expect(region.textContent).not.toContain('Ninguém encontrado')
    }
  })

  it('diz que a procura não terminou, acima do que houver', async () => {
    const { element } = await open({
      stages: buildStages(XStageStatus.DONE, { [XStage.PEOPLE]: XStageStatus.INTERRUPTED }),
      representatives: [buildPerson(1)],
    })

    expect(element.textContent).toContain('A procura por pessoas não terminou')
    expect(listCards(element)).toHaveLength(1)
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

  it('abre o post da pessoa quando a prova leva a ele', async () => {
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
    const synthesis = buildSynthesis({ conclusions: [HEADLINE_CONCLUSION, conclusion] })
    const { user } = renderXRounds([buildRound({ competitors: [competitor], synthesis })])

    const card = within(await screen.findByRole('article', { name: 'Pessoas falam' }))
    await user.click(card.getByRole('button', { name: /^\d+ provas?$/ }))
    await user.click(card.getByRole('button', { name: /Post da pessoa 11/ }))

    const chapter = screen.getByRole('region', { name: 'Pessoas' })
    const post = within(chapter).getByText('Post da pessoa 11', { selector: 'blockquote p' })
    const target = post.closest('tr') as HTMLElement
    const toggle = within(target).getByRole('button', { name: 'Detalhes do post de Pessoa 1' })
    const detail = document.getElementById(toggle.getAttribute('aria-controls') as string)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(detail).toBeVisible()
    expect(document.activeElement).toBe(target)

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(detail).not.toBeVisible()
  })
})
