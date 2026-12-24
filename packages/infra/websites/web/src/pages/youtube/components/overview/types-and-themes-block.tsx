import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { BlockPart } from '@/pages/youtube/components/overview/detail-lists/block-part'
import { TutorialYearsTable } from '@/pages/youtube/components/overview/types-and-themes/tutorial-years-table'
import { VideoTypesTable } from '@/pages/youtube/components/overview/types-and-themes/video-types-table'
import { ResearchNotes } from '@/pages/youtube/components/research-notes'
import { TextSegments } from '@/pages/youtube/components/text-segments'
import { readTutorialsByYear } from '@/pages/youtube/utils/tutorials-by-year'
import type { YoutubeBlockProps } from '@/pages/youtube/utils/youtube-block'

const LANGUAGE_TABLES = [
  { language: 'pt', label: 'Em português' },
  { language: 'en', label: 'Em inglês' },
] as const

export function TypesAndThemesBlock({ research }: YoutubeBlockProps) {
  const { videoTypes, videos, notes } = research
  const periods = readTutorialsByYear(videos)
  const introIndex = notes.videoTypes.findIndex((note) => note.body.at(-1)?.text.trimEnd().endsWith(':'))
  const notesBeforeTable = introIndex === -1 ? notes.videoTypes : notes.videoTypes.slice(0, introIndex + 1)
  const notesAfterTable = introIndex === -1 ? [] : notes.videoTypes.slice(introIndex + 1)

  return (
    <OverviewSection position={6} title="Tipos e temas" note="que formato de vídeo aparece e rende, e sobre o que se fala">
      <BlockPart title="Tipos de vídeo" note="vídeos de terceiros achados em buscas, com o tipo classificado por IA">
        {videoTypes.length === 0 ? (
          <p className="px-4 pb-3 text-[13px] text-ink-3">Nenhum tipo de vídeo na pesquisa.</p>
        ) : (
          LANGUAGE_TABLES.map(({ language, label }) => {
            const rows = videoTypes.filter((row) => row.language === language).sort((first, second) => second.videos - first.videos)
            return rows.length > 0 && <VideoTypesTable key={language} label={label} rows={rows} />
          })
        )}
        <ResearchNotes notes={notesBeforeTable} className="border-t border-line px-4 py-3" />
        {introIndex !== -1 && periods.length > 0 && <TutorialYearsTable periods={periods} />}
        <ResearchNotes notes={notesAfterTable} className="border-t border-line px-4 py-3" />
      </BlockPart>
      {notes.themes.length > 0 && (
        <BlockPart title="Temas" note="visualizações somadas dos vídeos da amostra">
          <div className="grid grid-cols-2 gap-3 px-4 pb-4">
            {notes.themes.map((theme, index) => (
              <article key={index} className="rounded-2 border border-line p-3">
                {theme.title && <h5 className="mb-1 text-[13px] font-bold">{theme.title}</h5>}
                <p className="text-[12.5px] leading-normal text-ink-2">
                  <TextSegments segments={theme.body} />
                </p>
              </article>
            ))}
          </div>
        </BlockPart>
      )}
      {notes.smallChannels.length > 0 && (
        <BlockPart title="Canais pequenos também alcançam">
          <ResearchNotes notes={notes.smallChannels} className="px-4 pb-4" />
        </BlockPart>
      )}
    </OverviewSection>
  )
}
