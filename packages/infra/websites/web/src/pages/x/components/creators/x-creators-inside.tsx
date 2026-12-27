import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsInsideCard } from '@/pages/x/components/creators/x-creators-inside-card'
import { listXOpenedVideos, toXCreatorsStage } from '@/pages/x/utils/x-creators'

type XCreatorsInsideProps = {
  creators: XCreatorsDocument
}

const TITLE = 'Melhores vídeos por dentro'

export function XCreatorsInside({ creators }: XCreatorsInsideProps) {
  const opened = listXOpenedVideos(creators.creators)

  return (
    <XCreatorsBlock title={TITLE} subtitle={opened.length > 0 ? `${opened.length} abertos` : ''}>
      <XPartState
        what="vídeo aberto pela coleta"
        stage={toXCreatorsStage(creators)}
        hasData={opened.length > 0}
      >
        <ul aria-label="Vídeos abertos" className="grid items-start gap-3 md:grid-cols-2">
          {opened.map(({ creator, video }) => (
            <XCreatorsInsideCard
              key={video.url}
              creator={creator}
              video={video}
              limits={creators.limits}
            />
          ))}
        </ul>
      </XPartState>
    </XCreatorsBlock>
  )
}
