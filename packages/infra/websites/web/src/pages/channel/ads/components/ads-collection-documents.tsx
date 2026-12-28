import type { DocumentSummary } from '@/api/models/document'
import { isAdsCollectionDocument } from '@/layout/utils/ads-research-documents'
import { DocumentItem } from '@/pages/project/components/document-item/document-item'

type AdsCollectionDocumentsProps = {
  projectId: string
  documents: DocumentSummary[]
}

export function AdsCollectionDocuments({ projectId, documents }: AdsCollectionDocumentsProps) {
  const collections = documents.filter((item) => isAdsCollectionDocument(item.slug))
  if (collections.length === 0) return null

  return (
    <section aria-label="Coleta de anúncios">
      <h2 className="mb-3 text-xl font-bold tracking-[-0.01em]">Coleta de anúncios</h2>
      <ul className="overflow-hidden rounded-3 bg-card shadow-1">
        {collections.map((item) => (
          <DocumentItem key={item.slug} projectId={projectId} document={item} />
        ))}
      </ul>
    </section>
  )
}
