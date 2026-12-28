import { screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { API_ROUTES } from '@/api/routes'
import { letQueriesRender } from '@/__tests__/utils/hold-second-reply'
import { ADVANCED_PATH, INITIAL_PATH, renderYoutubePage } from '@/pages/youtube/__tests__/utils/render-youtube-page'

const COUNTS_PATH = API_ROUTES.researchMaterials.counts('p1', 'youtube')
const WITH_MATERIAL = { [`GET ${COUNTS_PATH}`]: { body: { counts: [{ kind: 'video', count: 2 }] } } }

describe('collected material on the YouTube page', () => {
  it('closes the advanced research tab with the collected material, after the chapters', async () => {
    renderYoutubePage(ADVANCED_PATH, WITH_MATERIAL)

    const section = await screen.findByRole('region', { name: 'Material coletado' })
    const chapterNav = await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })

    expect(chapterNav.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('stays out of the initial research tab', async () => {
    const { api } = renderYoutubePage(INITIAL_PATH, WITH_MATERIAL)

    await screen.findByText('Os concorrentes publicam pouco.')
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(api.requestsTo('GET', COUNTS_PATH)).toHaveLength(0)
  })

  it('shows neither section nor warning for a project without material', async () => {
    const { api } = renderYoutubePage(ADVANCED_PATH)

    await screen.findByRole('navigation', { name: 'Capítulos da pesquisa' })
    await waitFor(() => expect(api.requestsTo('GET', COUNTS_PATH)).toHaveLength(1))
    await letQueriesRender()

    expect(screen.queryByRole('region', { name: 'Material coletado' })).not.toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
