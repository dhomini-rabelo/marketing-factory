import type { YoutubeThirdPartyVideo, YoutubeVideoTypeStats } from '@/api/models/youtube-research'
import { TutorialYearsTable } from '@/pages/youtube/components/chapters/content/tutorial-years-table'
import { VideoTypesTable } from '@/pages/youtube/components/chapters/content/video-types-table'
import { CardPill } from '@/layout/components/research/card-pill'
import { readTutorialsByYear } from '@/pages/youtube/utils/tutorials-by-year'
import { LANGUAGE_LABELS } from '@/pages/youtube/utils/youtube-labels'

type VideoFormatTablesProps = {
  videoTypes: YoutubeVideoTypeStats[]
  videos: YoutubeThirdPartyVideo[]
  collectedAt: string
}

const LANGUAGE_TABLES = [
  { language: 'pt', label: 'Tipos de vídeo em português' },
  { language: 'en', label: 'Tipos de vídeo em inglês' },
] as const

export function VideoFormatTables({ videoTypes, videos, collectedAt }: VideoFormatTablesProps) {
  const collectionYear = Number(collectedAt.slice(0, 4))
  const periods = readTutorialsByYear(videos, collectionYear)

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <p className="text-[12px] text-ink-3">Vídeos de terceiros achados em buscas, com o tipo classificado por IA.</p>
      {videoTypes.length === 0 ? (
        <p className="rounded-3 bg-card p-3 text-[13px] text-ink-3 shadow-1">Nenhum tipo de vídeo na pesquisa.</p>
      ) : (
        LANGUAGE_TABLES.map(({ language, label }) => {
          const rows = videoTypes.filter((row) => row.language === language).sort((first, second) => second.videos - first.videos)
          return (
            rows.length > 0 && (
              <div key={language} className="grid grid-cols-[minmax(0,1fr)] gap-2 rounded-3 bg-card p-3 shadow-1">
                <h4>
                  <CardPill>
                    <span className="capitalize">{LANGUAGE_LABELS[language]}</span>
                  </CardPill>
                </h4>
                <VideoTypesTable label={label} rows={rows} collectionYear={collectionYear} />
              </div>
            )
          )
        })
      )}
      <div className="grid grid-cols-[minmax(0,1fr)] rounded-3 bg-card p-3 shadow-1">
        {periods.length === 0 ? (
          <p className="text-[13px] text-ink-3">Nenhum tutorial com data na pesquisa.</p>
        ) : (
          <TutorialYearsTable periods={periods} />
        )}
      </div>
    </div>
  )
}
