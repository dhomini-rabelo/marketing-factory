import { screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { XSearchStatus } from '@/api/models/x-competitor'
import { XCreatorType, XDisclosure } from '@/api/models/x-round-document'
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
import { buildSummary } from './x-util-fixtures'

const COMPETITORS = ['tl;dv', 'Fathom']

const EXPECTED_COMPETITORS = COMPETITORS.map((name) => ({
  name,
  normalizedName: name.toLowerCase(),
}))

const bothTools = buildCreator({
  handle: 'ana',
  videos: [buildVideo({ tools: ['TL;DV'] }), buildVideo({ tools: ['Fathom', 'Zoom', 'Loom'] })],
})

describe('ferramentas de um criador', () => {
  it('names each competitor once and groups the rest as other', () => {
    expect(listXCreatorTools(bothTools, COMPETITORS)).toEqual(['tl;dv', 'Fathom', X_OTHER_TOOLS])
  })

  it('matches only the same type and a tool the creator talks about', () => {
    const filter = { type: XCreatorType.EDUCATOR, tool: 'Fathom' }

    expect(matchesXCreatorFilter(bothTools, filter, COMPETITORS)).toBe(true)
    expect(
      matchesXCreatorFilter(bothTools, { ...filter, type: XCreatorType.FOUNDER }, COMPETITORS),
    ).toBe(false)
    expect(
      matchesXCreatorFilter(buildCreator(), { ...filter, tool: 'Fathom' }, COMPETITORS),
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

  it('counts a creator in every tool and filters the list from a cell', async () => {
    const onSelect = vi.fn()
    const creators = buildCreatorsDocument({
      creators: [bothTools, buildCreator({ handle: 'bia' })],
    })
    const { user, goTo } = renderXSection(
      <XCreatorsMatrix
        creators={creators}
        selected={{ type: XCreatorType.EDUCATOR, tool: 'Fathom' }}
        onSelect={onSelect}
      />,
      { round: { creators, expectedCompetitors: EXPECTED_COMPETITORS } },
    )
    const table = within(screen.getByRole('table', { name: 'Quem fala de quê' }))

    expect(table.getByRole('button', { name: 'Ensino, tl;dv: 2' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(table.getByRole('button', { name: 'Ensino, Fathom: 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(table.getByRole('columnheader', { name: X_OTHER_TOOLS })).toBeInTheDocument()
    expect(table.getAllByRole('row')).toHaveLength(2)

    await user.click(table.getByRole('button', { name: 'Ensino, tl;dv: 2' }))

    expect(onSelect).toHaveBeenCalledWith({ type: XCreatorType.EDUCATOR, tool: 'tl;dv' })
    expect(goTo).toHaveBeenCalledWith(X_CREATORS_DESTINATION, X_CREATORS_LIST_FOCUS_KEY)
  })

  it('gives a cell the intensity of its count, with the strongest from three on', () => {
    const creators = buildCreatorsDocument({
      creators: ['ana', 'bia', 'caio', 'duda'].map((handle, position) =>
        buildCreator({
          handle,
          videos: [buildVideo({ tools: position === 0 ? ['tl;dv', 'Fathom'] : ['tl;dv'] })],
        }),
      ),
    })
    renderXSection(<XCreatorsMatrix creators={creators} selected={null} onSelect={vi.fn()} />, {
      round: { creators, expectedCompetitors: EXPECTED_COMPETITORS },
    })

    expect(screen.getByRole('button', { name: /tl;dv: 4$/ })).toHaveAttribute('data-level', '3')
    expect(screen.getByRole('button', { name: /Fathom: 1$/ })).toHaveAttribute('data-level', '1')
  })

  it('shows a dot without button where no creator talks about the tool', () => {
    const { expectedCompetitors } = buildSummary({ expectedCompetitors: EXPECTED_COMPETITORS })
    renderXSection(
      <XCreatorsMatrix creators={buildCreatorsDocument()} selected={null} onSelect={vi.fn()} />,
      { round: { expectedCompetitors } },
    )

    expect(screen.getAllByRole('button')).toHaveLength(1)
    expect(screen.getAllByText('·')).toHaveLength(2)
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

    await user.click(screen.getByRole('button', { name: 'Ensino, tl;dv: 1' }))

    expect(screen.getByRole('button', { name: 'Ensino, tl;dv: 1' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })
})
