import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { STUDY_RESEARCH } from '@/pages/youtube/__tests__/utils/chapters-fixture'
import { ADVANCED_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'
import { makeTopic, makeTopicVideo, TOPICS, TOPICS_RESEARCH } from '@/pages/youtube/__tests__/utils/topics-fixture'
import { TopicsChapter } from '@/pages/youtube/components/chapters/topics/topics-chapter'

function renderChapter() {
  const view = render(<TopicsChapter research={TOPICS_RESEARCH} />)
  const card = (topicId: string) => view.container.querySelector<HTMLDetailsElement>(`#tema-${topicId}`)!
  const listRows = (topicId: string) => [...card(topicId).querySelectorAll('[data-video]')]
  const listVideoIds = (topicId: string) => listRows(topicId).map((row) => row.getAttribute('data-video'))
  return { ...view, card, listRows, listVideoIds }
}

const INVENTED_LONG_VIDEOS = Array.from({ length: 60 }, (_, position) =>
  makeTopicVideo(`longo-${position + 1}`, {
    topicId: 'longo',
    language: position % 2 === 0 ? 'pt' : 'en',
    views: 1000 + position,
    timesChannelMedian: 60 - position,
    verdict: position < 50 ? 'performed' : 'underperformed',
  }),
)
const INVENTED_LONG_VIDEO_IDS = INVENTED_LONG_VIDEOS.map((video) => video.id)

function renderLongTopic() {
  const topics = { ...TOPICS, topics: [makeTopic('longo', INVENTED_LONG_VIDEOS)], videos: INVENTED_LONG_VIDEOS }
  const { container } = render(<TopicsChapter research={{ ...TOPICS_RESEARCH, topics }} />)
  const card = container.querySelector<HTMLDetailsElement>('#tema-longo')!
  const listVideoIds = () => [...card.querySelectorAll('[data-video]')].map((row) => row.getAttribute('data-video'))
  const topic = within(card)
  const click = (name: string) => userEvent.click(topic.getByRole('button', { name }))
  return { topic, click, listVideoIds }
}

function listTopicRows(container: HTMLElement) {
  return [...container.querySelectorAll('[data-topic-row]')].map((row) => row.getAttribute('data-topic-row'))
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn()
})

describe('YouTube topics chapter', () => {
  it('counts topics, videos, channels and judged videos from the document and states where the sample came from', () => {
    renderChapter()

    expect(screen.getByText(/3 temas em 34 vídeos de 34 canais\. Dá para comparar 3 deles/)).toBeInTheDocument()
    expect(screen.getByText(/vieram da busca do YouTube/)).toBeInTheDocument()
  })

  it('shows every topic in the table with medians, the ones that performed and the small samples', () => {
    const { container } = renderChapter()
    const row = container.querySelector<HTMLElement>('[data-topic-row="notas"]')!

    expect(listTopicRows(container)).toEqual(['consent', 'notas', 'vazio'])
    expect(within(row).getByText('1 de 3')).toBeInTheDocument()
    expect(within(row).getByText(/4\.200 visualizações/)).toBeInTheDocument()
    expect(within(row).getByText('menos de 3 vídeos')).toBeInTheDocument()
    expect(within(row).getByText(/2,5 vezes o normal/)).toBeInTheDocument()
  })

  it('keeps the decimals of the per day median below ten and rounds it from ten on', () => {
    const [notes, ...others] = TOPICS.topics
    const topics = {
      ...TOPICS,
      topics: [
        {
          ...notes!,
          languages: [
            { language: 'pt' as const, videos: 3, medianViews: 40, medianViewsPerDay: 0.315, medianViewsPerDaySample: 3 },
            { language: 'en' as const, videos: 3, medianViews: 900, medianViewsPerDay: 25.4, medianViewsPerDaySample: 2 },
          ],
        },
        ...others,
      ],
    }
    const { container } = render(<TopicsChapter research={{ ...TOPICS_RESEARCH, topics }} />)
    const row = within(container.querySelector<HTMLElement>('[data-topic-row="notas"]')!)

    expect(row.getByText('0,32 por dia (3 com data)')).toBeInTheDocument()
    expect(row.getByText('25 por dia (2 com data)')).toBeInTheDocument()
  })

  it('sorts the table by the header and opens the topic picked by name', async () => {
    const { container, card } = renderChapter()

    const table = within(screen.getByRole('region', { name: 'Todos os temas' }))
    await userEvent.click(table.getByRole('button', { name: 'Renderam' }))
    expect(listTopicRows(container)).toEqual(['notas', 'consent', 'vazio'])

    expect(card('vazio').open).toBe(false)
    await userEvent.click(screen.getByRole('button', { name: 'Tema sem vídeo' }))
    expect(card('vazio').open).toBe(true)
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled()
  })

  it('links every listed and cited video to YouTube in a new tab', () => {
    const { card, listRows } = renderChapter()

    for (const row of [...listRows('notas'), ...listRows('consent')]) {
      const link = within(row as HTMLElement).getByRole('link', { hidden: true })
      expect(link).toHaveAttribute('href', `https://www.youtube.com/watch?v=${row.getAttribute('data-video')}`)
      expect(link).toHaveAttribute('target', '_blank')
    }
    const reading = within(card('notas')).getByRole('group', { name: 'Leitura: Notas de reunião' })
    expect(within(reading).getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      'https://www.youtube.com/watch?v=notes-best',
      'https://www.youtube.com/watch?v=notes-weak',
    ])
    expect(within(reading).getByText(/Apoiada em 2 de 4 vídeos do tema; 3 dá para comparar/)).toBeInTheDocument()
    expect(within(card('consent')).getByText('Tema sem leitura escrita.')).toBeInTheDocument()
  })

  it('says não medido for the missing values, with the reason', () => {
    const { listRows } = renderChapter()
    const row = listRows('notas').find((item) => item.getAttribute('data-video') === 'notes-search') as HTMLElement

    expect(within(row).getAllByText('não medido').length).toBeGreaterThanOrEqual(10)
    expect(within(row).getAllByTitle('Só o resultado da busca foi lido').length).toBeGreaterThan(0)
    expect(row).toHaveTextContent('sem como comparar')
  })

  it('writes the approximate date, the description excerpt and the secondary topic', () => {
    const { card } = renderChapter()

    expect(card('notas')).toHaveTextContent('por volta de out. 2025')
    expect(card('notas')).toHaveTextContent('Do que trata (trecho da descrição): agenda da reunião')
    expect(card('notas')).toHaveTextContent('Também em: Aviso de gravação')
    expect(card('notas')).toHaveTextContent('Renderam 1 · No meio 1 · Não renderam 1 · Cedo para dizer 0 · Sem como comparar 1')
  })

  it('filters by result and language and says when nothing is left', async () => {
    const { card, listVideoIds } = renderChapter()
    const notes = within(card('notas'))

    await userEvent.click(notes.getByRole('button', { name: 'Não renderam' }))
    expect(listVideoIds('notas')).toEqual(['notes-weak'])

    await userEvent.click(notes.getByRole('button', { name: 'Português' }))
    expect(listVideoIds('notas')).toEqual([])
    expect(notes.getByText(/deixou de render entre os que dá para comparar/)).toBeInTheDocument()

    await userEvent.click(notes.getByRole('button', { name: 'Todos' }))
    await userEvent.click(notes.getByRole('button', { name: 'Português' }))
    await userEvent.selectOptions(notes.getByRole('combobox'), 'views')
    expect(listVideoIds('notas')).toEqual(['notes-old', 'notes-best', 'notes-weak', 'notes-search'])
  })

  it('shows 5 videos, then up to 25, and says how many there are', async () => {
    const { card, listRows } = renderChapter()
    const consent = within(card('consent'))

    expect(listRows('consent')).toHaveLength(5)
    await userEvent.click(consent.getByRole('button', { name: 'ver mais 20' }))

    expect(listRows('consent')).toHaveLength(25)
    expect(consent.getByText('25 de 30, na ordem escolhida')).toBeInTheDocument()

    await userEvent.click(consent.getByRole('button', { name: 'ver mais 5' }))

    expect(listRows('consent')).toHaveLength(30)
  })

  it('reaches every video of a long topic, 25 more at a time, and closes back to 5', async () => {
    const { topic, click, listVideoIds } = renderLongTopic()

    await click('ver mais 20')
    await click('ver mais 25')

    expect(listVideoIds()).toHaveLength(50)
    expect(topic.getByText('50 de 60, na ordem escolhida')).toBeInTheDocument()

    await click('ver mais 10')

    expect(listVideoIds()).toEqual(INVENTED_LONG_VIDEO_IDS)
    expect(topic.queryByText(/na ordem escolhida/)).not.toBeInTheDocument()

    await click('mostrar menos')

    expect(listVideoIds()).toEqual(INVENTED_LONG_VIDEO_IDS.slice(0, 5))
  })

  it('keeps the whole list open when the language filter and the order change', async () => {
    const { topic, click, listVideoIds } = renderLongTopic()
    await click('ver mais 20')
    await click('ver mais 25')
    await click('ver mais 10')

    await click('Português')

    expect(listVideoIds()).toEqual(INVENTED_LONG_VIDEO_IDS.filter((_, position) => position % 2 === 0))

    await click('Português')
    await userEvent.selectOptions(topic.getByRole('combobox'), 'views')

    expect(listVideoIds()).toEqual([...INVENTED_LONG_VIDEO_IDS].reverse())
  })

  it('does not shrink the list limit after a filter that leaves few videos', async () => {
    const { topic, click, listVideoIds } = renderLongTopic()

    await click('Não renderam')
    await click('ver mais 5')

    expect(listVideoIds()).toHaveLength(10)

    await click('Todos')

    expect(listVideoIds()).toEqual(INVENTED_LONG_VIDEO_IDS.slice(0, 25))
    expect(topic.getByText('25 de 60, na ordem escolhida')).toBeInTheDocument()
  })

  it('explains the rule and the gaps with numbers from the document', () => {
    renderChapter()

    expect(screen.getByRole('heading', { name: 'Como ler' })).toBeInTheDocument()
    expect(screen.getByText('Fora das contagens: 4 de canais oficiais e 12 fora do assunto.')).toBeInTheDocument()
  })

  it('says there is no topic when the list is empty', () => {
    render(<TopicsChapter research={{ ...TOPICS_RESEARCH, topics: { ...TOPICS, topics: [], videos: [] } }} />)

    expect(screen.getByText('Nenhum tema nesta pesquisa.')).toBeInTheDocument()
  })
})

describe('YouTube page and the topics chapter', () => {
  it('places the chapter right after the summary and adds it to the bar', async () => {
    renderYoutubePage(ADVANCED_PATH, { [`GET ${API_ROUTES.youtube.research('p1')}`]: { body: TOPICS_RESEARCH } })

    const bar = await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })

    expect(within(bar).getAllByRole('button').map((button) => button.textContent).slice(0, 2)).toEqual(['Resumo', 'Temas'])
    expect(screen.getByRole('region', { name: 'Resumo' }).nextElementSibling).toBe(screen.getByRole('region', { name: 'Temas' }))
  })

  it('keeps the page as before when the research has no topics', async () => {
    renderYoutubePage(ADVANCED_PATH, { [`GET ${API_ROUTES.youtube.research('p1')}`]: { body: STUDY_RESEARCH } })

    const bar = await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })

    expect(within(bar).queryByRole('button', { name: 'Temas' })).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Temas' })).not.toBeInTheDocument()
  })
})
