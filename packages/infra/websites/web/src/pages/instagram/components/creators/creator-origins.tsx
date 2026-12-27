import type { InstagramCreator } from '@/api/models/instagram'
import { FOUND_THROUGH_LABELS } from '@/pages/instagram/utils/creator-labels'
import { formatDate } from '@/pages/instagram/utils/format'

type CreatorOriginsProps = {
  creator: InstagramCreator
}

export function CreatorOrigins({ creator }: CreatorOriginsProps) {
  return (
    <ul aria-label="Origem" className="grid gap-0.5">
      {creator.foundThrough.map((origin) => (
        <li key={`${origin.kind}:${origin.source}`} className="break-words">
          achado por {FOUND_THROUGH_LABELS[origin.kind]}: {origin.source} · em{' '}
          {formatDate(origin.foundAt)}
          {origin.url && (
            <a
              href={origin.url}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-1.5 font-semibold text-brand"
            >
              ver origem ↗
            </a>
          )}
        </li>
      ))}
    </ul>
  )
}
