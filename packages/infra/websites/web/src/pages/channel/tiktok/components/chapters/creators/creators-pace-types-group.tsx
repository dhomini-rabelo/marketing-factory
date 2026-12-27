import { describeCreatorTypes } from '@/pages/channel/tiktok/components/chapters/creators/utils/describe-pace'
import { SourceMark } from '@/pages/channel/tiktok/components/shared/source-mark'
import type { CreatorReading } from '@/pages/channel/tiktok/utils/creator-readings'
import { VIDEO_ORIGIN_LABELS, type VideoOrigin } from '@/pages/channel/tiktok/utils/video-origin'

type CreatorsPaceTypesGroupProps = { origin: VideoOrigin; creators: CreatorReading[] }

export function CreatorsPaceTypesGroup({ origin, creators }: CreatorsPaceTypesGroupProps) {
  if (creators.length === 0) return null

  return (
    <div className="grid gap-1">
      <p className="text-[11px] font-bold uppercase text-ink-3">{VIDEO_ORIGIN_LABELS[origin]}</p>
      <ul className="grid gap-0.5 text-[12.5px]">
        {describeCreatorTypes(creators).map(({ text, isExample }) => (
          <li key={text}>
            {isExample && (
              <>
                <SourceMark kind="example" />{' '}
              </>
            )}
            {text}
          </li>
        ))}
      </ul>
    </div>
  )
}
