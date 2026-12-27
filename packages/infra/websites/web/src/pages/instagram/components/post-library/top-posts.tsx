import { PostList } from '@/pages/instagram/components/post-library/post-list'
import { SectionPart } from '@/pages/instagram/components/section-part'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import { describeMissingTimesNormal } from '@/pages/instagram/utils/post-labels'
import { listTopPosts } from '@/pages/instagram/utils/theme-summary'

export function TopPosts() {
  const { library } = usePostLibrary()
  const { top, measured } = listTopPosts(library.posts)
  const missingTimesNormal = describeMissingTimesNormal(top)
  const note = `os ${top.length} mais vistos; ${measured} de ${library.posts.length} posts têm visualizações medidas`

  return (
    <SectionPart title="Maiores resultados" note={note}>
      {missingTimesNormal && <p className="text-[12px] text-ink-3">{missingTimesNormal}</p>}
      <div className="rounded-3 bg-card px-3.5 py-1 shadow-1">
        <PostList posts={top} previewCount={top.length} revealLabel="Ver todos" />
      </div>
    </SectionPart>
  )
}
