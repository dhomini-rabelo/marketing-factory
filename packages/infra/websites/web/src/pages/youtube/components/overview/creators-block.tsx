import { useState } from 'react'
import { ModalDialog } from '@/layout/components/common/modal-dialog'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { CreatorCounts } from '@/pages/youtube/components/overview/creators/creator-counts'
import { CreatorList } from '@/pages/youtube/components/overview/creators/creator-list'
import { Sponsorship } from '@/pages/youtube/components/overview/creators/sponsorship'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { countByCountry, countByFit, countBySubscribers, countByType } from '@/pages/youtube/utils/creator-summary'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

const MAX_VISIBLE_CREATORS = 9

export function CreatorsBlock({ research }: YoutubeBlockProps) {
  const [showsAll, setShowsAll] = useState(false)
  const { creators, videos, notes } = research
  const total = formatNumber(creators.length)
  const evaluated = formatNumber(creators.filter(({ fit }) => fit !== null).length)
  const unchecked = formatNumber(creators.filter(({ subscribers }) => subscribers === null).length)
  const withCountry = formatNumber(creators.filter(({ country }) => country !== null).length)

  return (
    <OverviewSection
      position={5}
      title="Quem faz vídeo"
      note={`${total} canais de fora das empresas da categoria, achados nas buscas · ${evaluated} avaliados a fundo`}
    >
      <ResearchNotes notes={notes.creators} className="border-t border-line px-5 py-3" />
      {creators.length === 0 ? (
        <p className="border-t border-line px-5 py-3 text-[13px] text-ink-3">Nenhum criador na amostra.</p>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3.5 px-5 pb-4 pt-1">
            <CreatorCounts
              title="Inscritos"
              caveat={`${unchecked} de ${total} canais sem inscritos conferidos`}
              counts={countBySubscribers(creators)}
            />
            <CreatorCounts
              title="Tipo de criador"
              caveat={`só os ${evaluated} avaliados a fundo · classificado por IA`}
              counts={countByType(creators)}
            />
            <CreatorCounts
              title="Encaixe com o produto"
              caveat={`só os ${evaluated} avaliados a fundo · classificado por IA`}
              counts={countByFit(creators)}
            />
            <CreatorCounts
              title="País"
              caveat={`conhecido em só ${withCountry} de ${total} canais`}
              counts={countByCountry(creators)}
            />
          </div>
          <div className="border-t border-line px-5 pb-4 pt-3">
            <h4 className="pb-2 text-[13.5px] font-bold">
              Melhor encaixe
              <span className="ml-2 text-xs font-normal text-ink-3">
                os {Math.min(MAX_VISIBLE_CREATORS, creators.length)} primeiros · o resto no botão
              </span>
            </h4>
            <CreatorList creators={creators.slice(0, MAX_VISIBLE_CREATORS)} className="grid-cols-3 gap-x-5" />
            {creators.length > MAX_VISIBLE_CREATORS && (
              <button
                type="button"
                className="mt-3 text-[12.5px] font-semibold text-brand"
                onClick={() => setShowsAll(true)}
              >
                ver todos ({total})
              </button>
            )}
          </div>
        </>
      )}
      <Sponsorship
        notes={notes.sponsorship}
        videos={videos}
        competitorNames={research.competitors.map(({ name }) => name)}
      />
      {showsAll && (
        <ModalDialog title={`Todos os ${total} criadores`} onClose={() => setShowsAll(false)}>
          <CreatorList creators={creators} />
        </ModalDialog>
      )}
    </OverviewSection>
  )
}
