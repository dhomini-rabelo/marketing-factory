import type { ResearchNote } from '@/api/models/youtube-research'
import { formatNumber } from '@/pages/search-performance/utils/format-snapshot-values'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { TextSegments } from '@/pages/youtube/components/text-segments'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

export function ConclusionsBlock({ research }: YoutubeBlockProps) {
  const { lead, conclusions, recommendation, sample } = research

  return (
    <OverviewSection
      position={2}
      title="Conclusões"
      note={`${formatNumber(sample.videosOnTopic)} vídeos sobre o assunto, achados em ${formatNumber(sample.searches)} buscas · as contagens são dessa amostra, não do YouTube todo`}
    >
      <div className="grid gap-3.5 px-4 pb-4 pt-1">
        <article data-recommendation className="rounded-2 border border-brand bg-brand/5 px-4 py-3">
          <h4 className="text-[13px] font-bold text-brand">{recommendation.title}</h4>
          <p className="mt-1 text-[14px] leading-normal">
            <TextSegments segments={recommendation.body} />
          </p>
        </article>
        {lead.length === 0 && conclusions.length === 0 && (
          <p className="text-[13px] text-ink-3">A pesquisa não registrou conclusões.</p>
        )}
        {lead.length > 0 && <LeadCard notes={lead} />}
        {conclusions.length > 0 && <NoteCards notes={conclusions} columns="grid-cols-3" />}
      </div>
    </OverviewSection>
  )
}

function LeadCard({ notes: [first, ...rest] }: { notes: ResearchNote[] }) {
  return (
    <article data-lead className="grid min-w-0 content-start gap-1.5 rounded-2 border border-line p-3.5">
      {first.title && <h4 className="text-[13.5px] font-bold leading-snug">{first.title}</h4>}
      <p className="text-[12.5px] leading-normal text-ink-2">
        <TextSegments segments={first.body} />
      </p>
      <ResearchNotes notes={rest} />
    </article>
  )
}

function NoteCards({ notes, columns }: { notes: ResearchNote[]; columns: string }) {
  return (
    <div className={`grid gap-3.5 ${columns}`}>
      {notes.map((note, index) => (
        <article key={index} className="grid min-w-0 content-start gap-1.5 rounded-2 border border-line p-3.5">
          {note.title && <h4 className="text-[13.5px] font-bold leading-snug">{note.title}</h4>}
          <p className="text-[12.5px] leading-normal text-ink-2">
            <TextSegments segments={note.body} />
          </p>
        </article>
      ))}
    </div>
  )
}
