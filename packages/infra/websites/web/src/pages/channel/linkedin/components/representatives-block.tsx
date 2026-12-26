import type { PeopleData } from '@/api/models/linkedin-competitor'
import { RepresentativeRow } from '@/pages/channel/linkedin/components/representative-row'
import { StateMessage } from '@/pages/channel/linkedin/components/state-message'
import { ENGAGEMENT_KINDS, ENGAGEMENT_LABELS, hasCommentersSample, sortRepresentatives } from '@/pages/channel/linkedin/utils/calculos-pessoas'
import { OverviewSection } from '@/pages/seo/components/overview/overview-section'
import { HEAD_CELL_CLASS, NUMBER_HEAD_CELL_CLASS } from '@/pages/seo/utils/table-styles'

type RepresentativesBlockProps = {
  people: PeopleData
}

export function RepresentativesBlock({ people }: RepresentativesBlockProps) {
  const representatives = sortRepresentatives(people.representatives)
  const isReadable = hasCommentersSample(people)

  return (
    <OverviewSection
      position={8}
      title="Representantes da empresa que engajam"
      note="só quem apareceu comentando, reagindo ou repostando nos posts lidos; até 10 pessoas"
    >
      {!isReadable && (
        <StateMessage state="nao-aparece" tone="neutral">
          não aparece: a amostra de comentários não pôde ser lida
        </StateMessage>
      )}
      {isReadable && representatives.length === 0 && (
        <StateMessage state="nenhum-representante" tone="attention">
          {`nenhum representante apareceu na amostra de ${people.sample.commentsRead} comentários`}
        </StateMessage>
      )}
      {isReadable && representatives.length > 0 && (
        <div className="overflow-x-auto px-2 pb-3">
          <table className="w-full border-collapse text-[13px]">
            <thead>
              <tr>
                <th scope="col" className={HEAD_CELL_CLASS}>Pessoa</th>
                <th scope="col" className={HEAD_CELL_CLASS}>Nível</th>
                {ENGAGEMENT_KINDS.map((kind) => (
                  <th key={kind} scope="col" className={NUMBER_HEAD_CELL_CLASS}>{ENGAGEMENT_LABELS[kind]} (posts)</th>
                ))}
                <th scope="col" className={NUMBER_HEAD_CELL_CLASS}>Posts com interação</th>
                <th scope="col" className={HEAD_CELL_CLASS}>Posts do perfil</th>
              </tr>
            </thead>
            <tbody>
              {representatives.map((representative) => (
                <RepresentativeRow key={representative.name} representative={representative} postsRead={people.sample.postsRead} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </OverviewSection>
  )
}
