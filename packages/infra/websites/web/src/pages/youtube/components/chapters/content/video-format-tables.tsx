import type { YoutubeThirdPartyVideo, YoutubeVideoTypeStats } from '@/api/models/youtube-research'
import { TutorialYearsTable } from '@/pages/youtube/components/chapters/content/tutorial-years-table'
import { VideoTypesTable } from '@/pages/youtube/components/chapters/content/video-types-table'
import { readTutorialsByYear } from '@/pages/youtube/utils/tutorials-by-year'

type VideoFormatTablesProps = {
  videoTypes: YoutubeVideoTypeStats[]
  videos: YoutubeThirdPartyVideo[]
}

const LANGUAGE_TABLES = [
  { language: 'pt', label: 'Tipos de vídeo em português' },
  { language: 'en', label: 'Tipos de vídeo em inglês' },
] as const

export function VideoFormatTables({ videoTypes, videos }: VideoFormatTablesProps) {
  const periods = readTutorialsByYear(videos)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 rounded-3 bg-card p-3 shadow-1">
      <p className="text-[12px] text-ink-3">Vídeos de terceiros achados em buscas, com o tipo classificado por IA.</p>
      {videoTypes.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhum tipo de vídeo na pesquisa.</p>
      ) : (
        LANGUAGE_TABLES.map(({ language, label }) => {
          const rows = videoTypes.filter((row) => row.language === language).sort((first, second) => second.videos - first.videos)
          return rows.length > 0 && <VideoTypesTable key={language} label={label} rows={rows} />
        })
      )}
      {periods.length === 0 ? (
        <p className="text-[13px] text-ink-3">Nenhum tutorial com data na pesquisa.</p>
      ) : (
        <TutorialYearsTable periods={periods} />
      )}
    </div>
  )
}
