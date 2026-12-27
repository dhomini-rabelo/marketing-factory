import type { InstagramCreator } from '@/api/models/instagram'
import { describeConnectedBrands } from '@/pages/instagram/utils/creator-labels'

type CreatorConnectionItemProps = {
  creator: InstagramCreator
}

export function CreatorConnectionItem({ creator }: CreatorConnectionItemProps) {
  return (
    <li className="min-w-0 break-words">
      <a
        href={creator.profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-brand"
      >
        @{creator.handle}
      </a>
      {`: ${describeConnectedBrands(creator)}`}
    </li>
  )
}
