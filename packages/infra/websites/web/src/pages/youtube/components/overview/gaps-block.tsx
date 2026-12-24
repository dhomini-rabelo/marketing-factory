import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { GapCard } from '@/pages/youtube/components/overview/gaps/gap-card'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

export function GapsBlock({ research }: YoutubeBlockProps) {
  const { gaps, notes } = research

  return (
    <OverviewSection position={10} title="Lacunas e plano" note="vídeos que faltam na amostra, na ordem sugerida para produzir">
      <BlockPart title="Vídeos para produzir" note="nenhum tem audiência garantida; uma falta na amostra pode não ser uma falta no YouTube">
        <ResearchNotes notes={notes.plan} className="px-4 pb-3" />
        {gaps.length === 0 ? (
          <p className="px-4 pb-3 text-[13px] text-ink-3">Nenhuma lacuna na pesquisa.</p>
        ) : (
          <ol className="grid grid-cols-2 gap-3 px-4 pb-4">
            {[...gaps].sort((first, second) => first.order - second.order).map((gap) => (
              <GapCard key={gap.order} gap={gap} />
            ))}
          </ol>
        )}
      </BlockPart>
      {notes.production.length > 0 && (
        <BlockPart title="Como produzir">
          <ResearchNotes notes={notes.production} className="px-4 pb-4" />
        </BlockPart>
      )}
    </OverviewSection>
  )
}
