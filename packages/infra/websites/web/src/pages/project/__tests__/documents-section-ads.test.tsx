import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { DocumentSummary } from '@/api/models/document'
import { API_ROUTES } from '@/api/routes'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { DocumentsSection } from '@/pages/project/components/documents-section/documents-section'

const PROJECT_ID = 'p1'

const summary = (slug: string, title: string): DocumentSummary => ({
  slug,
  title,
  description: `Descrição de ${title}`,
  updatedAt: '2026-03-01T12:00:00.000Z',
})

const COLLECTION = summary('anuncios-coleta', 'Anúncios coleta')
const COLLECTION_SURPLUS = summary('anuncios-coleta-2', 'Anúncios coleta 2')
const USER_DOCUMENT = summary('anuncios-de-natal', 'Anúncios de Natal')

function renderSection(documents: DocumentSummary[]) {
  mockApi({ [`GET ${API_ROUTES.documents.list(PROJECT_ID)}`]: { body: { documents } } })
  renderWithProviders(<DocumentsSection projectId={PROJECT_ID} />)
}

describe('DocumentsSection with ads research', () => {
  it('should list the user documents without the ads collection ones', async () => {
    renderSection([COLLECTION, COLLECTION_SURPLUS, USER_DOCUMENT])

    expect(await screen.findByText(USER_DOCUMENT.title)).toBeInTheDocument()
    expect(screen.queryByText(COLLECTION.title)).not.toBeInTheDocument()
    expect(screen.queryByText(COLLECTION_SURPLUS.title)).not.toBeInTheDocument()
  })

  it('should show the empty state when there are only ads collection documents', async () => {
    renderSection([COLLECTION, COLLECTION_SURPLUS])

    expect(await screen.findByText(/Nenhum|nenhum/)).toBeInTheDocument()
    expect(screen.queryByText(COLLECTION.title)).not.toBeInTheDocument()
    expect(screen.queryByText(COLLECTION_SURPLUS.title)).not.toBeInTheDocument()
  })
})
