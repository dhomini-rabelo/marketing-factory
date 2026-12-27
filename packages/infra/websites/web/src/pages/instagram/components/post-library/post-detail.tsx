import { useParams } from 'react-router'
import { useInstagramPostData } from '@/layout/hooks/api/use-instagram-post-data'
import { PostComments } from '@/pages/instagram/components/post-library/post-comments'
import { PostDetailContent } from '@/pages/instagram/components/post-library/post-detail-content'
import { PostDetailError } from '@/pages/instagram/components/post-library/post-detail-error'
import { PostDetailLoading } from '@/pages/instagram/components/post-library/post-detail-loading'
import { usePostLibrary } from '@/pages/instagram/contexts/post-library-context'

type PostDetailProps = {
  code: string
}

export function PostDetail({ code }: PostDetailProps) {
  const { projectId = '' } = useParams()
  const { collectionId } = usePostLibrary()
  const { state, actions } = useInstagramPostData({
    projectId,
    collectionId,
    code,
    enabled: true,
  })

  if (state.isLoading) return <PostDetailLoading />
  if (state.isError && !state.data) return <PostDetailError onRetry={() => actions.refetch()} />
  if (!state.data) return null

  return (
    <>
      <PostDetailContent post={state.data} />
      <PostComments reading={state.data.commentReading} />
    </>
  )
}
