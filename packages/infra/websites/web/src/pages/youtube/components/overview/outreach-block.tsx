import { formatCount } from '@/pages/seo/utils/format-count'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { OutreachTable } from '@/pages/youtube/components/overview/outreach/outreach-table'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

const STAGES = [
  { stage: 'brazil', title: 'Brasil' },
  { stage: 'english', title: 'Em inglês, para uma segunda etapa' },
] as const

export function OutreachBlock({ research }: YoutubeBlockProps) {
  const entries = [...research.outreach].sort((first, second) => first.order - second.order)

  return (
    <OverviewSection
      position={4}
      title="Criadores para abordar"
      note={`${formatCount(entries.length, 'nome', 'nomes')} · a ordem é uma sugestão · o encaixe foi classificado por IA`}
    >
      <ResearchNotes notes={research.notes.outreach} className="border-t border-line px-4 py-3" />
      {entries.length === 0 && <p className="px-4 pb-4 text-[13px] text-ink-3">Nenhum criador para abordar.</p>}
      {STAGES.map(({ stage, title }) => {
        const stageEntries = entries.filter((entry) => entry.stage === stage)
        if (stageEntries.length === 0) return null

        return (
          <div key={stage} data-stage={stage} className="border-t border-line px-4 pb-3 pt-3">
            <h4 className="pb-1 text-[13.5px] font-bold">{title}</h4>
            <OutreachTable entries={stageEntries} research={research} />
          </div>
        )
      })}
      {research.notes.creatorSteps.length > 0 && (
        <BlockPart title="Como abordar">
          <ResearchNotes notes={research.notes.creatorSteps} className="px-4 pb-4" />
        </BlockPart>
      )}
    </OverviewSection>
  )
}
