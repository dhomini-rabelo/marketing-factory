import type { InstagramCreator } from '@/api/models/instagram'
import { PROFILE_UNAVAILABLE } from '@/pages/instagram/utils/creator-labels'
import { findOriginUrl } from '@/pages/instagram/utils/creators'

type CreatorAccountCellProps = {
  creator: InstagramCreator
}

export function CreatorAccountCell({ creator }: CreatorAccountCellProps) {
  return (
    <>
      <a
        href={creator.profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-brand underline"
      >
        @{creator.handle}
      </a>
      {creator.profileUnavailable && (
        <span className="block text-[11px] font-normal text-attention">
          {PROFILE_UNAVAILABLE}
          <a
            href={findOriginUrl(creator)}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1.5 font-semibold text-brand"
          >
            ver origem ↗
          </a>
        </span>
      )}
    </>
  )
}
