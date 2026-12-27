import type { InstagramBrandSheet } from '@/api/models/instagram'
import { formatCount, formatDate } from '@/pages/instagram/utils/format'
import { NOT_MEASURED } from '@/pages/instagram/utils/post-labels'

export function BrandFollowers({ followers }: { followers: InstagramBrandSheet['followers'] }) {
  const { value, readAt, source, reason } = followers

  return (
    <div className="grid content-start gap-0.5">
      <dt className="text-[11px] font-bold uppercase text-ink-3">Seguidores</dt>
      {value === null ? (
        <dd>
          {NOT_MEASURED}: {reason}
        </dd>
      ) : (
        <>
          <dd className="font-brand text-[22px] font-extrabold leading-tight tabular-nums">{formatCount(value)}</dd>
          <dd className="text-[11px] text-ink-3">
            {readAt && `lido em ${formatDate(readAt)}`}
            {source && (
              <a href={source} target="_blank" rel="noreferrer" className="ml-2 font-semibold text-brand">
                fonte dos seguidores
              </a>
            )}
          </dd>
        </>
      )}
    </div>
  )
}
