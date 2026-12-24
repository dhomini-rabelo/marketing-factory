import type { OpportunitiesChapter } from '@/api/models/youtube-research-chapters'
import { CrossReadingClaim } from '@/pages/youtube/components/chapters/opportunities/cross-reading-claim'

export function CrossReadingDetail({ row }: { row: OpportunitiesChapter['crossReading'][number] }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 pt-2">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4">
        <CrossReadingClaim title="Cliente diz" claim={row.customers} />
        <CrossReadingClaim title="Quem promete" claim={row.promisedBy} />
        <CrossReadingClaim title="Quem é criticado" claim={row.criticized} />
        <CrossReadingClaim title="Conteúdo" claim={row.content} />
      </div>
      <p>
        <b>O que indica:</b> {row.suggests}
      </p>
      <p className="text-attention">
        <b>O que não prova:</b> {row.doesNotProve}
      </p>
    </div>
  )
}
