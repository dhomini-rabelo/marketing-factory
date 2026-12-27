import type { TiktokRealCreator } from '@/api/models/tiktok-round-data'
import { CreatorsSize } from '@/pages/channel/tiktok/components/chapters/creators/creators-size'
import { isWebUrl, NOT_INFORMED } from '@/pages/channel/tiktok/utils/round-values'

export function CreatorsMissingItem({ creator }: { creator: TiktokRealCreator }) {
  const { handle, size, sizeDate, missing, evidence } = creator

  return (
    <li className="grid gap-0.5 break-words border-t border-line py-1.5 text-[12.5px] first:border-t-0">
      <p>
        <b>{handle}</b>{' '}
        {evidence &&
          (isWebUrl(evidence.url) ? (
            <a href={evidence.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand">
              {evidence.sourceName}
            </a>
          ) : (
            <span className="font-semibold">{evidence.sourceName}</span>
          ))}
      </p>
      {(size || sizeDate) && <CreatorsSize size={size} sizeDate={sizeDate} />}
      <p className="text-ink-2">Falta: {missing.length > 0 ? missing.join('; ') : NOT_INFORMED}</p>
    </li>
  )
}
