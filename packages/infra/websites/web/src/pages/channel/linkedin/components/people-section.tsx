import type { LinkedinCompetitorHttp } from '@/api/models/linkedin-competitor'
import { AudienceBlock } from '@/pages/channel/linkedin/components/audience-block'
import { CommentersBlock } from '@/pages/channel/linkedin/components/commenters-block'
import { RepresentativePostsBlock } from '@/pages/channel/linkedin/components/representative-posts-block'
import { RepresentativesBlock } from '@/pages/channel/linkedin/components/representatives-block'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'

type PeopleSectionProps = {
  data: LinkedinCompetitorHttp
}

export function PeopleSection({ data }: PeopleSectionProps) {
  const { people } = data

  return (
    <div data-secao="pessoas" data-competitor={data.competitor}>
      {people ? (
        <>
          <AudienceBlock followers={data.followers} people={people} />
          <CommentersBlock people={people} />
          <RepresentativesBlock people={people} />
          <RepresentativePostsBlock people={people} />
        </>
      ) : (
        <div className="mt-2.5 rounded-3 bg-card pt-3 shadow-1">
          <StateMessage state="nao-coletado" tone="neutral">
            pessoas não coletadas nesta coleta
          </StateMessage>
        </div>
      )}
    </div>
  )
}
