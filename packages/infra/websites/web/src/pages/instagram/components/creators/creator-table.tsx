import type { InstagramLanguage } from '@/api/models/instagram'
import { CreatorRow } from '@/pages/instagram/components/creators/creator-row'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import { CREATOR_ACCOUNT_COLUMN, CREATOR_DATA_COLUMNS } from '@/pages/instagram/utils/creator-columns'
import {
  describeLanguageHeading,
  GROUP_TITLES,
  LIST_LANGUAGE_NOTE,
} from '@/pages/instagram/utils/creator-labels'
import { CreatorGroup, selectGroupCreators } from '@/pages/instagram/utils/creators'

type CreatorTableProps = {
  language: InstagramLanguage
  group: CreatorGroup
}

export function CreatorTable({ language, group }: CreatorTableProps) {
  const { state } = useCollectionCreators()
  const creators = selectGroupCreators({ creators: state.data?.creators ?? [], language, group })
  const title = `${describeLanguageHeading(language)}: ${GROUP_TITLES[group]}`

  if (creators.length === 0) return null

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-1">
      <h5 className="text-[12.5px] font-bold">{title}</h5>
      {group === CreatorGroup.EXTERNAL_LIST && (
        <p className="text-[11.5px] text-ink-3">{LIST_LANGUAGE_NOTE}</p>
      )}
      <div className="overflow-x-auto">
        <table
          aria-label={title}
          className="w-full min-w-[640px] table-fixed border-collapse text-left text-[12.5px] max-md:block max-md:min-w-0"
        >
          <thead className="max-md:hidden">
            <tr>
              {[CREATOR_ACCOUNT_COLUMN, ...CREATOR_DATA_COLUMNS[group]].map((column) => (
                <th
                  key={column.label}
                  scope="col"
                  style={{ width: column.width }}
                  className="pb-1.5 pr-2 align-bottom text-[11px] font-bold uppercase text-ink-3"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="tabular-nums max-md:block">
            {creators.map((creator) => (
              <CreatorRow key={creator.handle} creator={creator} group={group} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
