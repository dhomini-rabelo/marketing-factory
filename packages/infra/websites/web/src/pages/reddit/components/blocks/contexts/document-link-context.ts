import { createContext, useContext } from 'react'

export type OpenDocument = (slug: string) => void

export const DocumentLinkContext = createContext<OpenDocument | null>(null)

export function useDocumentLinkContext() {
  const openDocument = useContext(DocumentLinkContext)
  if (!openDocument) throw new Error('useDocumentLinkContext must be used inside DocumentLinkContext')

  return openDocument
}
