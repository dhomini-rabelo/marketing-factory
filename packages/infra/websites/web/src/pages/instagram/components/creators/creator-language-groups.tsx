import type { InstagramLanguage } from '@/api/models/instagram'
import { CreatorTable } from '@/pages/instagram/components/creators/creator-table'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import {
  describeLanguageHeading,
  describePartialLanguage,
} from '@/pages/instagram/utils/creator-labels'
import {
  CreatorGroup,
  MINIMUM_LIBRARY_CREATORS,
  selectGroupCreators,
} from '@/pages/instagram/utils/creators'

type CreatorLanguageGroupsProps = {
  language: InstagramLanguage
}

export function CreatorLanguageGroups({ language }: CreatorLanguageGroupsProps) {
  const { state } = useCollectionCreators()
  const libraryCount = selectGroupCreators({
    creators: state.data?.creators ?? [],
    language,
    group: CreatorGroup.LIBRARY,
  }).length

  return (
    <section
      aria-label={describeLanguageHeading(language)}
      className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3"
    >
      <h4 className="text-[13.5px] font-bold">{describeLanguageHeading(language)}</h4>
      {libraryCount < MINIMUM_LIBRARY_CREATORS && (
        <p className="text-[12.5px] font-semibold text-attention">
          {describePartialLanguage({ count: libraryCount, language })}
        </p>
      )}
      {Object.values(CreatorGroup).map((group) => (
        <CreatorTable key={group} language={language} group={group} />
      ))}
    </section>
  )
}
