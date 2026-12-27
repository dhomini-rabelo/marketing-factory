import type { InstagramCreator } from '@/api/models/instagram'
import {
  CONNECTION_LABELS,
  describeConnectedBrands,
} from '@/pages/instagram/utils/creator-labels'
import { formatDate } from '@/pages/instagram/utils/format'

type CreatorConnectionsProps = {
  creator: InstagramCreator
}

export function CreatorConnections({ creator }: CreatorConnectionsProps) {
  if (!creator.connections || creator.connections.length === 0) {
    return <p>ligações: {describeConnectedBrands(creator)}</p>
  }

  return (
    <ul aria-label="Ligações" className="grid gap-0.5">
      {creator.connections.map((connection) => (
        <li key={`${connection.kind}:${connection.brand}:${connection.url}`}>
          ligação com {connection.brand}: {CONNECTION_LABELS[connection.kind]} · lida em{' '}
          {formatDate(connection.readAt)}
          <a
            href={connection.url}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-1.5 font-semibold text-brand"
          >
            ver sinal ↗
          </a>
        </li>
      ))}
    </ul>
  )
}
