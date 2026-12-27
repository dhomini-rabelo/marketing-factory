import { CollectionMeasures } from '@/pages/instagram/components/collection-header/collection-measures'
import { CollectionPicker } from '@/pages/instagram/components/collection-header/collection-picker'

export function CollectionHeader() {
  return (
    <div className="grid justify-items-start gap-2">
      <CollectionPicker />
      <CollectionMeasures />
    </div>
  )
}
