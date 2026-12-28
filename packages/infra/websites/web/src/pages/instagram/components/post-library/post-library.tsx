import { useParams } from 'react-router'
import { useInstagramLibraryData } from '@/layout/hooks/api/use-instagram-library-data'
import { PostLibraryContent } from '@/pages/instagram/components/post-library/post-library-content'
import { PostLibraryEmpty } from '@/pages/instagram/components/post-library/post-library-empty'
import { PostLibraryError } from '@/pages/instagram/components/post-library/post-library-error'
import { PostLibraryLoading } from '@/pages/instagram/components/post-library/post-library-loading'
import { UnconfirmedPosts } from '@/pages/instagram/components/post-library/unconfirmed-posts'
import { PostLibraryContext } from '@/pages/instagram/contexts/post-library-context'

type PostLibraryProps = {
  collectionId: string
}

export function PostLibrary({ collectionId }: PostLibraryProps) {
  const { projectId = '' } = useParams()
  const { state, actions } = useInstagramLibraryData({
    projectId,
    collectionId,
    enabled: collectionId !== '',
  })

  if (state.isLoading) return <PostLibraryLoading />
  if (state.isError && !state.data) return <PostLibraryError onRetry={() => actions.refetch()} />
  if (!state.data) return null

  return (
    <>
      {state.data.totalPosts === 0 ? (
        <PostLibraryEmpty />
      ) : (
        <PostLibraryContext.Provider value={{ collectionId, library: state.data }}>
          <PostLibraryContent key={collectionId} />
        </PostLibraryContext.Provider>
      )}
      <UnconfirmedPosts posts={state.data.postsWithoutConfirmedTopic} />
    </>
  )
}
