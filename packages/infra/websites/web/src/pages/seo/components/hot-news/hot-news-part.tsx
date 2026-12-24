import { HotNewsEmpty } from '@/pages/seo/components/hot-news/hot-news-empty'
import { HotNewsError } from '@/pages/seo/components/hot-news/hot-news-error'
import { HotNewsFrame } from '@/pages/seo/components/hot-news/hot-news-frame'
import { HotNewsList } from '@/pages/seo/components/hot-news/hot-news-list'
import { HotNewsLoading } from '@/pages/seo/components/hot-news/hot-news-loading'
import { HotNewsUnformatted } from '@/pages/seo/components/hot-news/hot-news-unformatted'
import { useHotNewsData } from '@/pages/seo/hooks/use-hot-news-data'

type HotNewsPartProps = {
  projectId: string
}

export function HotNewsPart({ projectId }: HotNewsPartProps) {
  const { state, actions } = useHotNewsData(projectId)
  const { result } = state

  if (state.isLoading) {
    return (
      <HotNewsFrame projectId={projectId} research={null}>
        <HotNewsLoading />
      </HotNewsFrame>
    )
  }
  if (state.isError) {
    return (
      <HotNewsFrame projectId={projectId} research={null}>
        <HotNewsError onRetry={actions.refetch} />
      </HotNewsFrame>
    )
  }
  if (result === null) {
    return (
      <HotNewsFrame projectId={projectId} research={null}>
        <HotNewsEmpty />
      </HotNewsFrame>
    )
  }
  if (result.kind === 'unformatted') {
    return (
      <HotNewsFrame projectId={projectId} research={null}>
        <HotNewsUnformatted text={result.text} />
      </HotNewsFrame>
    )
  }

  return (
    <HotNewsFrame projectId={projectId} research={result.research}>
      <HotNewsList research={result.research} />
    </HotNewsFrame>
  )
}
