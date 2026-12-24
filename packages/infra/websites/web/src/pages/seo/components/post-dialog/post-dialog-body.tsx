import type { PlannedPost } from '@/pages/seo/utils/post-calendar-types'
import { PostDialogContent } from '@/pages/seo/components/post-dialog/post-dialog-content'
import { usePostContentsData } from '@/pages/seo/hooks/use-post-contents-data'
import { buildPostKey } from '@/pages/seo/utils/build-post-key'

type PostDialogBodyProps = {
  projectId: string
  post: PlannedPost
}

export function PostDialogBody({ projectId, post }: PostDialogBodyProps) {
  const { state, actions } = usePostContentsData({ projectId, enabled: post.isGenerated })

  if (!post.isGenerated) return <p className="text-ink-2">Este post ainda não foi gerado.</p>
  if (state.isLoading) return <p role="status" className="text-ink-2">Carregando o texto do post...</p>
  if (state.isError || !state.contentsByPost) {
    return (
      <div role="alert">
        <p className="font-semibold text-attention">Não foi possível carregar o texto do post. Tente de novo.</p>
        <button
          type="button"
          className="mt-3 rounded-2 bg-card px-3.5 py-2 text-sm font-semibold shadow-1"
          onClick={() => actions.refetch()}
        >
          Tentar de novo
        </button>
      </div>
    )
  }

  const saved = state.contentsByPost.get(buildPostKey(post.date, post.title))
  if (!saved) return <p className="text-ink-2">Este post está marcado como gerado, mas o texto não foi enviado ao app.</p>

  const owner = { projectId, date: post.date, title: post.title, savedImages: saved.images }

  return <PostDialogContent text={saved.content} owner={owner} />
}
