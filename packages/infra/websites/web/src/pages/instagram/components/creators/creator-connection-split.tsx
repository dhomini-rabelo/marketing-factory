import type { InstagramLanguage } from '@/api/models/instagram'
import { CreatorConnectionItem } from '@/pages/instagram/components/creators/creator-connection-item'
import { useCollectionCreators } from '@/pages/instagram/hooks/use-collection-creators'
import { selectLibraryCreatorsByConnection } from '@/pages/instagram/utils/creators'

type CreatorConnectionSplitProps = {
  language: InstagramLanguage
}

export function CreatorConnectionSplit({ language }: CreatorConnectionSplitProps) {
  const { state } = useCollectionCreators()
  const { connected, others } = selectLibraryCreatorsByConnection(
    state.data?.creators ?? [],
    language,
  )

  return (
    <>
      {connected.length > 0 && (
        <ul aria-label="Com ligação com marca" className="flex flex-wrap gap-x-3 gap-y-0.5">
          {connected.map((creator) => (
            <CreatorConnectionItem key={creator.handle} creator={creator} />
          ))}
        </ul>
      )}
      {others.length > 0 && (
        <details className="min-w-0">
          <summary className="cursor-pointer font-semibold text-brand">
            Os demais, sem ligação vista ({others.length})
          </summary>
          <ul aria-label="Sem ligação vista" className="flex flex-wrap gap-x-3 gap-y-0.5 pt-1">
            {others.map((creator) => (
              <CreatorConnectionItem key={creator.handle} creator={creator} />
            ))}
          </ul>
        </details>
      )}
    </>
  )
}
