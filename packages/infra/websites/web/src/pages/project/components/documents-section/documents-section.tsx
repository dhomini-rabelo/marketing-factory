import { useDocumentsData } from '@/layout/hooks/api/use-documents-data'
import { isAdsCollectionDocument } from '@/layout/utils/ads-research-documents'
import { isRedditResearchDocument } from '@/layout/utils/reddit-research-documents'
import { DocumentsSectionEmpty } from '@/pages/project/components/documents-section/documents-section-empty'
import { DocumentsSectionError } from '@/pages/project/components/documents-section/documents-section-error'
import { DocumentsSectionList } from '@/pages/project/components/documents-section/documents-section-list'
import { DocumentsSectionLoading } from '@/pages/project/components/documents-section/documents-section-loading'

type DocumentsSectionProps = {
  projectId: string
}

export function DocumentsSection({ projectId }: DocumentsSectionProps) {
  const documentsRequest = useDocumentsData(projectId)
  const { data, isLoading, isError } = documentsRequest.state

  if (isLoading) return <DocumentsSectionLoading />
  if (isError || !data) return <DocumentsSectionError onRetry={() => documentsRequest.actions.refetch()} />

  const documents = data.filter(
    (item) => !isRedditResearchDocument(item.slug) && !isAdsCollectionDocument(item.slug),
  )
  if (documents.length === 0) return <DocumentsSectionEmpty />

  return <DocumentsSectionList projectId={projectId} documents={documents} />
}
