import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { mockApi } from '@/__tests__/utils/mock-api'
import { renderWithProviders } from '@/__tests__/utils/render-with-providers'
import { DocumentsSection } from '@/pages/project/components/documents-section/documents-section'
import {
  buildResearchRoutes,
  OTHER_DOCUMENT,
  PROJECT_ID,
  REPORT,
  RESEARCH_DOCUMENTS,
} from '@/pages/reddit/__tests__/utils/research-fixture'

describe('DocumentsSection with Reddit research', () => {
  it('should list the other documents without the Reddit ones', async () => {
    mockApi(buildResearchRoutes([...RESEARCH_DOCUMENTS, OTHER_DOCUMENT]))

    renderWithProviders(<DocumentsSection projectId={PROJECT_ID} />)

    expect(await screen.findByText(OTHER_DOCUMENT.title)).toBeInTheDocument()
    expect(screen.queryByText(REPORT.title)).not.toBeInTheDocument()
    expect(screen.queryByText(REPORT.description)).not.toBeInTheDocument()
  })

  it('should show the empty state when there are only Reddit documents', async () => {
    mockApi(buildResearchRoutes())

    renderWithProviders(<DocumentsSection projectId={PROJECT_ID} />)

    expect(await screen.findByText(/Nenhum|nenhum/)).toBeInTheDocument()
    expect(screen.queryByText(REPORT.title)).not.toBeInTheDocument()
  })
})
