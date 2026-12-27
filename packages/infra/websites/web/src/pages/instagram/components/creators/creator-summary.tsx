import { InstagramLanguage } from '@/api/models/instagram'
import { CreatorLanguageSummary } from '@/pages/instagram/components/creators/creator-language-summary'
import { CreatorsEmpty } from '@/pages/instagram/components/creators/creators-empty'
import { CreatorsError } from '@/pages/instagram/components/creators/creators-error'
import { CreatorsLoading } from '@/pages/instagram/components/creators/creators-loading'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'

export function CreatorSummary() {
  const { state, actions } = useCollectionCreators()

  if (state.isError && !state.data) return <CreatorsError onRetry={actions.refetch} />
  if (!state.data) return <CreatorsLoading />
  if (state.data.creators.length === 0) return <CreatorsEmpty />

  const summaries = state.data.summary.filter(
    ({ language, total }) => language !== InstagramLanguage.OTHER || total > 0,
  )

  return (
    <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
      {summaries.map(({ language }) => (
        <CreatorLanguageSummary key={language} language={language} />
      ))}
    </div>
  )
}
