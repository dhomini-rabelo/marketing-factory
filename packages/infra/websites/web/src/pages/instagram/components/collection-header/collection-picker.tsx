import { useParams } from 'react-router'
import { RoundSelect } from '@/layout/components/research/round-select'
import { useInstagramCollectionsData } from '@/layout/hooks/api/use-instagram-collections-data'
import { useInstagramCollectionId } from '@/pages/instagram/hooks/use-instagram-collection-id'
import { buildCollectionOptions } from '@/pages/instagram/utils/build-collection-options'

export function CollectionPicker() {
  const { projectId = '' } = useParams()
  const collections = useInstagramCollectionsData(projectId).state.data ?? []
  const { state, actions } = useInstagramCollectionId()
  const selected = collections.find((collection) => collection.id === state.collectionId)

  if (collections.length === 0) return null

  return (
    <RoundSelect
      options={buildCollectionOptions(collections)}
      selectedId={selected?.id ?? null}
      onSelect={actions.setCollectionId}
    />
  )
}
