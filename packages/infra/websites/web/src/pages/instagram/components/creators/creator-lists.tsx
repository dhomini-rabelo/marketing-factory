import { CreatorLanguageGroups } from '@/pages/instagram/components/creators/creator-language-groups'
import { CreatorsEmpty } from '@/pages/instagram/components/creators/creators-empty'
import { CreatorsError } from '@/pages/instagram/components/creators/creators-error'
import { CreatorsLoading } from '@/pages/instagram/components/creators/creators-loading'
import { OtherLanguageCreators } from '@/pages/instagram/components/creators/other-language-creators'
import { PostLibraryContext } from '@/pages/instagram/contexts/post-library-context'
import { useCreatorLists } from '@/pages/instagram/hooks/use-creator-lists'
import { LISTED_LANGUAGES } from '@/pages/instagram/utils/creators'

export function CreatorLists() {
  const { state, actions } = useCreatorLists()

  if (state.hasFailed) return <CreatorsError onRetry={actions.refetch} />
  if (!state.creators) return <CreatorsLoading />
  if (state.creators.length === 0) return <CreatorsEmpty />
  if (!state.library) return <CreatorsLoading />

  return (
    <PostLibraryContext.Provider
      value={{ collectionId: state.collectionId, library: state.library }}
    >
      <div className="grid w-full min-w-0 grid-cols-[minmax(0,1fr)] gap-4">
        {LISTED_LANGUAGES.map((language) => (
          <CreatorLanguageGroups key={language} language={language} />
        ))}
        <OtherLanguageCreators />
      </div>
    </PostLibraryContext.Provider>
  )
}
