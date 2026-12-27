import { useParams } from 'react-router'
import type { InstagramPostDetail } from '@/api/models/instagram'
import { useInstagramLinksData } from '@/layout/hooks/api/use-instagram-links-data'
import { PostDetailFieldList } from '@/pages/instagram/components/post-library/post-detail-field-list'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'
import { listPageFields, listReadingFields } from '@/pages/instagram/utils/post-detail-fields'
import { isNotWatched } from '@/pages/instagram/utils/post-labels'

type PostDetailContentProps = {
  post: InstagramPostDetail
}

export function PostDetailContent({ post }: PostDetailContentProps) {
  const { projectId = '' } = useParams()
  const { collectionId, library } = usePostLibrary()
  const links = useInstagramLinksData({ projectId, collectionId, enabled: true })
  const isCompetitorAccount =
    links.state.data?.profiles.some(
      (profile) => profile.handle === post.account && profile.competitorId !== null,
    ) ?? false
  const codes = library.posts.map(({ code }) => code)

  return (
    <div className="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-3 pb-3 max-lg:grid-cols-[minmax(0,1fr)]">
      <section
        aria-label="Lido na página"
        className="grid content-start gap-2 rounded-3 border border-line p-3"
      >
        <h4 className="text-[12px] font-extrabold">Lido na página</h4>
        {isNotWatched(post) && (
          <p className="text-[12px] font-bold text-attention">
            Vídeo não assistido: valem só os números e a legenda que vieram.
          </p>
        )}
        <PostDetailFieldList fields={listPageFields({ post, isCompetitorAccount })} />
      </section>
      <section
        aria-label="Leitura do Claude"
        className="grid content-start gap-2 rounded-3 border border-brand bg-bg p-3"
      >
        <p className="justify-self-start rounded-full bg-brand px-2 py-0.5 text-[10.5px] font-bold uppercase text-card">
          leitura do Claude
        </p>
        <p className="text-[11.5px] text-ink-3">É interpretação, não fato.</p>
        <PostDetailFieldList fields={listReadingFields({ post, codes })} />
      </section>
    </div>
  )
}
