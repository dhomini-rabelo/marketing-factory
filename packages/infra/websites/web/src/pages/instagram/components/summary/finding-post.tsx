import { useParams } from 'react-router'
import type { InstagramPostSource } from '@/api/models/instagram'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { describeViewsPerFollower, NOT_MEASURED } from '@/pages/instagram/utils/post-labels'

export function FindingPost({ source }: { source: InstagramPostSource }) {
  const { projectId = '' } = useParams()
  const { state } = useInstagramCollectionId()
  const library = useInstagramLibraryData({
    projectId,
    collectionId: state.collectionId,
    enabled: state.collectionId !== '',
  })
  const post = library.state.data?.posts.find(({ code }) => code === source.code)
  const ratio = post ? describeViewsPerFollower(post) : NOT_MEASURED

  return (
    <li>
      <a href={source.link} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
        {source.account ? `@${source.account}` : `post ${source.code}`} ↗
      </a>
      {ratio !== NOT_MEASURED && ` ${ratio} visualizações por seguidor`}
    </li>
  )
}
