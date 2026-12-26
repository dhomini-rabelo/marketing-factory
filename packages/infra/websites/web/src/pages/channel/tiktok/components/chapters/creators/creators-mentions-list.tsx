import type { TiktokCitedCreator, TiktokWebMention } from '@/api/models/tiktok-round-data'
import { CreatorsCitedPage } from '@/pages/channel/tiktok/components/chapters/creators/creators-cited-page'
import { EvidenceView } from '@/pages/channel/tiktok/components/shared/evidence-view'
import { WebEvidence } from '@/pages/channel/tiktok/components/shared/web-evidence'

type CreatorsMentionsListProps = {
  mentions: TiktokWebMention[]
  cited: TiktokCitedCreator[]
}

export function CreatorsMentionsList({ mentions, cited }: CreatorsMentionsListProps) {
  if (mentions.length + cited.length === 0) {
    return <p className="text-[12px] text-ink-3">não achado nas páginas abertas</p>
  }

  return (
    <ul>
      {mentions.map(({ name, note, evidence }, index) => (
        <li key={`${name}-${index}`} className="grid gap-0.5 break-words border-t border-line py-2 first:border-t-0">
          <p className="text-[13.5px] font-bold">{name}</p>
          <p className="text-[12px] text-ink-2">{note}</p>
          <WebEvidence evidence={evidence} />
        </li>
      ))}
      {cited.map(({ handle, page, note, evidence }, index) => (
        <li key={`${handle}-${index}`} className="grid gap-0.5 break-words border-t border-line py-2 first:border-t-0">
          <p className="text-[13.5px] font-bold">{handle}</p>
          <p className="text-[12px] text-ink-2">{note}</p>
          <CreatorsCitedPage page={page} />
          <EvidenceView evidence={evidence} />
        </li>
      ))}
    </ul>
  )
}
