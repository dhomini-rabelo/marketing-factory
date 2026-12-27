import { type XCreatorsDocument, XVideoApproach } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsEmptyReason } from '@/pages/x/components/creators/x-creators-empty-reason'
import { XCreatorsModelRow } from '@/pages/x/components/creators/x-creators-model-row'
import {
  X_APPROACH_COLUMNS,
  X_APPROACH_GRID_CLASS_NAME,
} from '@/pages/x/components/creators/x-creators-models-columns'

type XCreatorsModelsProps = {
  creators: XCreatorsDocument
}

const TITLE = 'Como abordam'

export function XCreatorsModels({ creators }: XCreatorsModelsProps) {
  const videos = creators.creators.flatMap((creator) => creator.videos)
  const models = Object.values(XVideoApproach)
    .map((approach) => ({
      approach,
      videos: videos.filter((video) => video.approach === approach),
    }))
    .filter((model) => model.videos.length > 0)
    .sort((first, second) => second.videos.length - first.videos.length)

  if (models.length === 0) {
    return (
      <XCreatorsBlock title={TITLE}>
        {creators.creators.length === 0 ? (
          <XCreatorsEmptyReason creators={creators} />
        ) : (
          <XReason field="creators.videos" limits={creators.limits} isCard />
        )}
      </XCreatorsBlock>
    )
  }

  return (
    <XCreatorsBlock
      title={TITLE}
      subtitle="Visualizações, respostas, salvos e salvos por mil visualizações são medianas"
      isReading
    >
      <div className="rounded-2 bg-card shadow-1">
        <div aria-hidden className="hidden px-3.5 py-2 text-[11.5px] font-semibold text-ink-3 md:block">
          <span className={`ml-4 ${X_APPROACH_GRID_CLASS_NAME}`}>
            <span>Modelo</span>
            {X_APPROACH_COLUMNS.map((column) => (
              <span key={column.metric}>{column.label}</span>
            ))}
          </span>
        </div>
        <div className="border-line md:border-t">
          {models.map((model) => (
            <XCreatorsModelRow
              key={model.approach}
              approach={model.approach}
              videoUrls={model.videos.map((video) => video.url)}
              howItIsMade={
                creators.approachNotes.find((note) => note.approach === model.approach)?.howItIsMade
              }
              limits={creators.limits}
            />
          ))}
        </div>
      </div>
    </XCreatorsBlock>
  )
}
