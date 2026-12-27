import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { XSearchStatus } from '@/api/models/x-competitor'
import { XContentLanguage, XCreatorType, XDisclosure } from '@/api/models/x-round-document'
import { XCreatorsChapter } from '@/pages/x/components/chapters/creators/x-creators-chapter'
import { XCreatorsMatrix } from '@/pages/x/components/creators/x-creators-matrix'
import {
  listXCreatorTools,
  matchesXCreatorFilter,
  X_CREATORS_LIST_FOCUS_KEY,
  X_OTHER_TOOLS,
} from '@/pages/x/utils/x-creators'
import { X_CREATORS_DESTINATION } from '@/pages/x/utils/x-destination'
import { buildCreator, buildCreatorsDocument, buildVideo, renderXSection } from './x-creators-fixtures'

const COMPETITORS = ['tl;dv', 'Fathom']

const bothTools = buildCreator({
  handle: 'ana',
  videos: [buildVideo({ tools: ['TL;DV'] }), buildVideo({ tools: ['Fathom', 'Zoom', 'Loom'] })],
})

describe('ferramentas de um criador', () => {
  it('names each competitor once and groups the rest as other', () => {
    expect(listXCreatorTools(bothTools, COMPETITORS)).toEqual(['tl;dv', 'Fathom', X_OTHER_TOOLS])
  })

  it('matches only the same type and language', () => {
    const filter = { type: XCreatorType.EDUCATOR, language: XContentLanguage.PT }

    expect(matchesXCreatorFilter(bothTools, filter)).toBe(true)
    expect(matchesXCreatorFilter(bothTools, { ...filter, type: XCreatorType.FOUNDER })).toBe(false)
    expect(
      matchesXCreatorFilter(bothTools, { ...filter, language: XContentLanguage.EN }),
    ).toBe(false)
  })
})

describe('quem fala de quê', () => {
  it('sums up creators, videos and declared ads at the top of the chapter', () => {
    const creators = buildCreatorsDocument({
      creators: [
        buildCreator({
          videos: [buildVideo({ disclosure: XDisclosure.DECLARED }), buildVideo()],
        }),
      ],
    })
    renderXSection(<XCreatorsChapter />, { round: { creators } })

    expect(
      screen.getByText('1 criador, 2 vídeos, 1 com publicidade declarada'),
    ).toBeInTheDocument()
  })

  it('counts creators by type and language and filters the list from a cell', async () => {
    const onSelect = vi.fn()
    const creators = buildCreatorsDocument({
      creators: [
        bothTools,
        buildCreator({ handle: 'bia' }),
        buildCreator({ handle: 'caio', language: XContentLanguage.EN }),
      ],
    })
    const { user, goTo } = renderXSection(
      <XCreatorsMatrix
        creators={creators}
        selected={{ type: XCreatorType.EDUCATOR, language: XContentLanguage.EN }}
        onSelect={onSelect}
      />,
      { round: { creators } },
    )
    const table = within(screen.getByRole('table', { name: 'Quem são' }))

    expect(table.getByRole('button', { name: 'Ensino, Português: 2' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(table.getByRole('button', { name: 'Ensino, Inglês: 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(table.getAllByRole('row')).toHaveLength(2)

    await user.click(table.getByRole('button', { name: 'Ensino, Português: 2' }))

    expect(onSelect).toHaveBeenCalledWith({
      type: XCreatorType.EDUCATOR,
      language: XContentLanguage.PT,
    })
    expect(goTo).toHaveBeenCalledWith(X_CREATORS_DESTINATION, X_CREATORS_LIST_FOCUS_KEY)
  })

  it('gives a cell the intensity of its count, with the strongest from three on', () => {
    const creators = buildCreatorsDocument({
      creators: ['ana', 'bia', 'caio', 'duda'].map((handle, position) =>
        buildCreator({
          handle,
          language: position === 0 ? XContentLanguage.EN : XContentLanguage.PT,
        }),
      ),
    })
    renderXSection(<XCreatorsMatrix creators={creators} selected={null} onSelect={vi.fn()} />)

    expect(screen.getByRole('button', { name: /Português: 3$/ })).toHaveAttribute('data-level', '3')
    expect(screen.getByRole('button', { name: /Inglês: 1$/ })).toHaveAttribute('data-level', '1')
  })

  it('shows a dot without button where there is no creator of that language', () => {
    renderXSection(
      <XCreatorsMatrix creators={buildCreatorsDocument()} selected={null} onSelect={vi.fn()} />,
    )

    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getAllByText('·')).toHaveLength(1)
  })

  it('shows the searches that were made when no creator was found', () => {
    const creators = buildCreatorsDocument({
      creators: [],
      searches: [
        { query: 'tl;dv', half: 1, status: XSearchStatus.DONE, resultsRead: 30, valid: 0 },
        { query: 'fathom', half: 2, status: XSearchStatus.DONE, resultsRead: 12, valid: 0 },
      ],
    })
    renderXSection(<XCreatorsMatrix creators={creators} selected={null} onSelect={vi.fn()} />)

    expect(
      screen.getByText('Nada encontrado. Termos: tl;dv, fathom. Resultados lidos: 42'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('keeps the chosen cell pressed inside the chapter', async () => {
    const { user } = renderXSection(<XCreatorsChapter />)

    await user.click(screen.getByRole('button', { name: 'Ensino, Português: 1' }))

    expect(screen.getByRole('button', { name: 'Ensino, Português: 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
