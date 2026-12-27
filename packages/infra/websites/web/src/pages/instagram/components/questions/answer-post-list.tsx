import { PostRow } from '@/pages/instagram/components/post-library/post-row'
import { PostLibraryContext } from '@/pages/instagram/contexts/post-library-context'
import { useCollectionLibrary } from '@/pages/instagram/hooks/use-collection-library'

type AnswerPostListProps = {
  posts: { code: string; link: string | null; account: string | null }[]
}

export function AnswerPostList({ posts }: AnswerPostListProps) {
  const { state, actions } = useCollectionLibrary()

  if (state.isError && !state.data) {
    return (
      <p role="alert" className="text-[12.5px] text-attention">
        Não foi possível carregar os posts citados.{' '}
        <button type="button" className="font-semibold underline" onClick={() => actions.refetch()}>
          Tentar de novo
        </button>
      </p>
    )
  }
  if (!state.data) {
    return <p className="text-[12.5px] text-ink-3">Carregando os posts citados...</p>
  }

  const libraryPosts = new Map(state.data.posts.map((post) => [post.code, post]))

  return (
    <PostLibraryContext.Provider value={{ collectionId: state.collectionId, library: state.data }}>
      <ul className="grid grid-cols-[minmax(0,1fr)] rounded-3 bg-card px-3.5 py-1 shadow-1">
        {posts.map(({ code, link, account }) => {
          const libraryPost = libraryPosts.get(code)
          if (libraryPost) return <PostRow key={code} post={libraryPost} />

          return (
            <li key={code} className="border-t border-line py-2 text-[12px] first:border-t-0">
              {link ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all font-semibold text-brand"
                >
                  {account ?? link} ↗
                </a>
              ) : (
                <span>post {code}</span>
              )}
              <span className="text-ink-3"> · fora do acervo</span>
            </li>
          )
        })}
      </ul>
    </PostLibraryContext.Provider>
  )
}
