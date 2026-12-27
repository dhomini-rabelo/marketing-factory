import { useParams } from 'react-router'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { useInstagramSummaryData } from '@/layout/hooks/api/use-instagram-summary-data'
import { Section } from '@/pages/instagram/components/section'
import { FindingCard } from '@/pages/instagram/components/summary/finding-card'
import { SummaryError } from '@/pages/instagram/components/summary/summary-error'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { formatAmount } from '@/pages/instagram/utils/format'
import { FINDINGS_SECTION } from '@/pages/instagram/utils/research-sections'

export function SummaryFindings() {
  const { projectId = '' } = useParams()
  const { state } = useInstagramCollectionId()
  const input = { projectId, collectionId: state.collectionId, enabled: state.collectionId !== '' }
  const summary = useInstagramSummaryData(input)
  const library = useInstagramLibraryData(input)

  if (summary.state.isLoading) {
    return <p role="status" className="text-[13px] text-ink-3">Carregando os achados...</p>
  }
  if (summary.state.isError && !summary.state.data) {
    return <SummaryError message="Não foi possível carregar os achados." onRetry={() => summary.actions.refetch()} />
  }

  const findings = summary.state.data?.summary?.findings ?? []
  if (findings.length === 0) return null

  const postCount = library.state.data?.posts.length
  const title = postCount
    ? `O que ${formatAmount({ value: postCount, singular: 'post real mostra', plural: 'posts reais mostram' })}`
    : 'O que os posts reais mostram'

  return (
    <Section id={FINDINGS_SECTION.id} title={title} note="valem para estes posts, não para o Instagram inteiro">
      <ol className="grid grid-cols-2 gap-2 max-md:grid-cols-[minmax(0,1fr)]">
        {findings.map((finding) => (
          <FindingCard key={finding.title} finding={finding} />
        ))}
      </ol>
    </Section>
  )
}
