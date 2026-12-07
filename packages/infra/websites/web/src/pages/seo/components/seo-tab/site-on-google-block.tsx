import { useSelectedSnapshot } from '@/pages/search-performance/hooks/use-selected-snapshot'
import { SnapshotEmpty } from '@/pages/search-performance/components/snapshot/snapshot-empty'
import { SnapshotError } from '@/pages/search-performance/components/snapshot/snapshot-error'
import { SnapshotHeader } from '@/pages/search-performance/components/snapshot/snapshot-header'
import { SnapshotIndexing } from '@/pages/search-performance/components/snapshot/snapshot-indexing'
import { SnapshotLoading } from '@/pages/search-performance/components/snapshot/snapshot-loading'
import { SnapshotNewPrompt } from '@/pages/search-performance/components/snapshot/snapshot-new-prompt'
import { SnapshotReminder } from '@/pages/search-performance/components/snapshot/snapshot-reminder'
import { SnapshotTotals } from '@/pages/search-performance/components/snapshot/snapshot-totals'
import { SnapshotWarnings } from '@/pages/search-performance/components/snapshot/snapshot-warnings'
import { SeoBlock } from '@/pages/seo/components/seo-tab/seo-block'
import { SITE_ON_GOOGLE_ANCHOR } from '@/pages/seo/utils/seo-tab-sections'

type SiteOnGoogleBlockProps = {
  projectId: string
}

function SiteOnGoogleBody({ projectId }: SiteOnGoogleBlockProps) {
  const { state, actions } = useSelectedSnapshot(projectId)
  const { snapshot, snapshots } = state
  const latest = snapshots.find((summary) => summary.isLatest)

  if (state.isLoading) return <SnapshotLoading />
  if (state.isError) return <SnapshotError onRetry={actions.retry} />
  if (state.isEmpty) return <SnapshotEmpty />
  if (!snapshot) return null

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SnapshotHeader snapshot={snapshot} snapshots={snapshots} />
        {latest && <SnapshotReminder latest={latest} />}
      </div>
      <SnapshotWarnings warnings={snapshot.warnings} />
      <SnapshotTotals totals={snapshot.totals} />
      <div className="grid grid-cols-[minmax(0,1fr)_300px] items-start gap-4">
        <div className="rounded-3 bg-card p-4 shadow-1">
          <SnapshotIndexing indexing={snapshot.indexing} />
        </div>
        <SnapshotNewPrompt projectId={projectId} />
      </div>
    </>
  )
}

export function SiteOnGoogleBlock({ projectId }: SiteOnGoogleBlockProps) {
  return (
    <SeoBlock
      id={SITE_ON_GOOGLE_ANCHOR}
      step="1"
      title="Site no Google"
      description="Retrato do Search Console: como o site aparece na busca e quais consultas e páginas estão quase no top 10."
    >
      <SiteOnGoogleBody projectId={projectId} />
    </SeoBlock>
  )
}
