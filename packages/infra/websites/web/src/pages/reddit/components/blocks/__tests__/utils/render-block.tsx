import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'
import { vi } from 'vitest'
import { DocumentLinkContext } from '@/pages/reddit/components/blocks/contexts/document-link-context'
import type { OpenDocument } from '@/pages/reddit/components/blocks/contexts/document-link-context'

export function renderBlock(ui: ReactElement) {
  const openDocument = vi.fn<OpenDocument>()
  const view = render(<DocumentLinkContext value={openDocument}>{ui}</DocumentLinkContext>)

  return { ...view, openDocument, user: userEvent.setup() }
}
