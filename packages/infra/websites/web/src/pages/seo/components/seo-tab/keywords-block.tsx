import { useSelectedSnapshot } from '@/pages/search-performance/hooks/use-selected-snapshot'
import { NearTopTenList } from '@/pages/search-performance/components/snapshot/near-top-ten-list'
import { SnapshotError } from '@/pages/search-performance/components/snapshot/snapshot-error'
import { SnapshotLoading } from '@/pages/search-performance/components/snapshot/snapshot-loading'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { NoSnapshotNotice } from '@/pages/seo/components/seo-tab/no-snapshot-notice'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'
import { SITE_ON_GOOGLE_ANCHOR } from '@/pages/seo/utils/seo-tab-sections'

type KeywordsBlockProps = {
  projectId: string
}

function KeywordsBody({ projectId }: KeywordsBlockProps) {
  const { state, actions } = useSelectedSnapshot(projectId)
  const { snapshot } = state

  if (state.isLoading) return <SnapshotLoading />
  if (state.isError) return <SnapshotError onRetry={actions.retry} />
  if (state.isEmpty) {
    return (
      <NoSnapshotNotice
        text="Ainda não há retrato do site."
        href={`#${SITE_ON_GOOGLE_ANCHOR}`}
        linkLabel="Gravar o primeiro retrato em Site no Google"
      />
    )
  }
  if (!snapshot) return null

  return (
    <>
      <NearTopTenList kind="queries" rows={snapshot.nearTopTen.queries} totalRows={snapshot.queryCount} showBand />
      <p className="text-[13px] text-ink-2">{formatNumber(snapshot.queryCount)} consultas no retrato, ao todo</p>
    </>
  )
}

export function KeywordsBlock({ projectId }: KeywordsBlockProps) {
  return (
    <SeoBlock
      id="palavras-chave"
      step="2"
      title="Palavras-chave"
      description="As consultas em que o nosso site aparece no Google, do mesmo retrato do Search Console, e onde vale insistir."
    >
      <KeywordsBody projectId={projectId} />
    </SeoBlock>
  )
}
