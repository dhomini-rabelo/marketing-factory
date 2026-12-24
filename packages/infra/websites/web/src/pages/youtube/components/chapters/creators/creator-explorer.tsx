import { useState } from 'react'
import type { YoutubeCreator } from '@/api/models/youtube-research'
import { ModalDialog } from '@/layout/components/common/modal-dialog'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { formatCount } from '@/pages/seo/utils/format-count'
import { CreatorList } from '@/pages/youtube/components/chapters/creators/creator-list'

const MAX_VISIBLE_CREATORS = 5

export function CreatorExplorer({ creators }: { creators: YoutubeCreator[] }) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const sortedCreators = [...creators].sort((first, second) => second.viewsOnTopic - first.viewsOnTopic)

  return (
    <div role="group" aria-label="Lista de criadores" className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
      <header className="flex flex-wrap items-baseline gap-x-2">
        <h4 className="text-[13px] font-bold">Canais de fora das empresas da categoria</h4>
        <p className="text-[12px] text-ink-3">
          {formatCount(creators.length, 'canal', 'canais')}, do mais visto para o menos visto no tema
        </p>
      </header>
      {creators.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhum criador na pesquisa.</p>
      ) : (
        <CreatorList creators={sortedCreators.slice(0, MAX_VISIBLE_CREATORS)} />
      )}
      {creators.length > MAX_VISIBLE_CREATORS && (
        <button type="button" className="justify-self-start text-[12.5px] font-semibold text-brand" onClick={() => setIsDialogOpen(true)}>
          ver todos ({formatNumber(creators.length)})
        </button>
      )}
      {isDialogOpen && (
        <ModalDialog title={`Todos os ${formatNumber(creators.length)} criadores`} onClose={() => setIsDialogOpen(false)}>
          <CreatorList creators={sortedCreators} />
        </ModalDialog>
      )}
    </div>
  )
}
