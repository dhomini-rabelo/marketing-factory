import type { PeopleData } from '@/api/models/linkedin-competitor'
import { RepresentativePostsCard } from '@/pages/channel/linkedin/components/representative-posts-card'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { MAX_PROFILES_READ, sortRepresentatives } from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'

type RepresentativePostsBlockProps = {
  people: PeopleData
}

export function RepresentativePostsBlock({ people }: RepresentativePostsBlockProps) {
  const representatives = sortRepresentatives(people.representatives)

  return (
    <OverviewSection
      position={9}
      title="O que os representantes publicam"
      note={`até ${MAX_PROFILES_READ} perfis por concorrente, até 5 posts de cada, só leitura`}
    >
      {representatives.length === 0 ? (
        <StateMessage state="nenhum-representante" tone="attention">
          sem representante na amostra, nenhum perfil foi aberto
        </StateMessage>
      ) : (
        <div className="grid gap-3 px-5 pb-5 pt-1">
          {representatives.map((representative) => (
            <RepresentativePostsCard key={representative.name} representative={representative} />
          ))}
        </div>
      )}
    </OverviewSection>
  )
}
