import { CreatorsPaceStack } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-stack'
import { describeCreatorPlace } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { describeAccount } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-ugc'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'

export function CreatorsPaceAccount({ creator }: { creator: CreatorReading }) {
  const account = describeAccount(creator.account)

  return (
    <CreatorsPaceStack note={describeCreatorPlace(creator)}>
      <a
        href={`https://www.tiktok.com/${account}`}
        target="_blank"
        rel="noreferrer"
        className="font-semibold text-brand [overflow-wrap:anywhere]"
        onClick={(event) => event.stopPropagation()}
      >
        {account}
      </a>
    </CreatorsPaceStack>
  )
}
