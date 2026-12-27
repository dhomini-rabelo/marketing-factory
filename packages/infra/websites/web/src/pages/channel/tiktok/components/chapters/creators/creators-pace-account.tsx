import { CreatorsPaceStack } from '@/pages/channel/tiktok/components/chapters/creators/creators-pace-stack'
import { describeCreatorPlace } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'
import { describeAccount } from '@/pages/channel/tiktok/utils/describe-account'

export function CreatorsPaceAccount({ creator }: { creator: CreatorReading }) {
  const account = describeAccount(creator.account)
  const isInvented = creator.isExampleOnly || (creator.isExampleNote && Boolean(creator.note?.type))
  const place = (
    <>
      {describeCreatorPlace(creator)}
      {isInvented && (
        <>
          {' '}
          <SourceMark kind="example" />
        </>
      )}
    </>
  )

  return (
    <CreatorsPaceStack note={place}>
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
