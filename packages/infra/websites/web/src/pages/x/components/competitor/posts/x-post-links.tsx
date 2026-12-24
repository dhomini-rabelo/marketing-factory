import type { XLink } from '@/api/models/x-competitor'
import { XExternalLink } from '@/pages/x/components/common/x-external-link'
import { X_DESTINATION_LABELS, X_PLACEMENT_LABELS } from '@/pages/x/utils/x-labels'

type XPostLinksProps = {
  links: XLink[]
}

export function XPostLinks({ links }: XPostLinksProps) {
  if (links.length === 0) {
    return <p>Links: nenhum</p>
  }

  return (
    <ul aria-label="Links" className="grid gap-1.5">
      {links.map((link, index) => (
        <li key={index}>
          <XExternalLink href={link.url}>{link.url}</XExternalLink>
          <p className="text-[13px] text-ink-2">
            {X_PLACEMENT_LABELS[link.placement]} · destino:{' '}
            {link.destination ? X_DESTINATION_LABELS[link.destination] : 'não mostrado'} · oferta:{' '}
            {link.offer ?? 'não mostrada'}
          </p>
        </li>
      ))}
    </ul>
  )
}
