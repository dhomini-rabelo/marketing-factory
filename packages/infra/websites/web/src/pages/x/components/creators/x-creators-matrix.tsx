import { type XCreatorsDocument, XCreatorType } from '@/api/models/x-round-document'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { XCreatorsEmptyReason } from '@/pages/x/components/creators/x-creators-empty-reason'
import { XCreatorsMatrixCell } from '@/pages/x/components/creators/x-creators-matrix-cell'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { matchesXCreatorFilter, X_OTHER_TOOLS, type XCreatorsFilter } from '@/pages/x/utils/x-creators'
import { X_CREATOR_TYPE_LABELS } from '@/pages/x/utils/x-labels'

type XCreatorsMatrixProps = {
  creators: XCreatorsDocument
  selected: XCreatorsFilter | null
  onSelect: (filter: XCreatorsFilter) => void
}

const TITLE = 'Quem fala de quê'

export function XCreatorsMatrix({ creators, selected, onSelect }: XCreatorsMatrixProps) {
  const { round } = useXRound()

  if (creators.creators.length === 0) {
    return (
      <XCreatorsBlock title={TITLE}>
        <XCreatorsEmptyReason creators={creators} />
      </XCreatorsBlock>
    )
  }

  const competitorNames = round.expectedCompetitors.map((competitor) => competitor.name)
  const tools = [...competitorNames, X_OTHER_TOOLS]
  const types = Object.values(XCreatorType).filter((type) =>
    creators.creators.some((creator) => creator.type === type),
  )

  return (
    <XCreatorsBlock
      title={TITLE}
      subtitle="Número de criadores. Quem fala de duas ferramentas entra nas duas"
    >
      <div className="overflow-x-auto rounded-2 bg-card shadow-1">
        <table aria-label={TITLE} className="w-full border-collapse text-left text-[13px]">
          <thead>
            <tr className="text-[11.5px] text-ink-3">
              <th scope="col" className="sticky left-0 bg-card px-3.5 py-2 font-semibold">
                Tipo de criador
              </th>
              {tools.map((tool) => (
                <th key={tool} scope="col" className="px-2 py-2 text-center font-semibold">
                  {tool}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {types.map((type) => (
              <tr key={type} className="border-t border-line">
                <th scope="row" className="sticky left-0 z-10 min-w-32 bg-card px-3.5 py-1.5 font-bold">
                  {X_CREATOR_TYPE_LABELS[type]}
                </th>
                {tools.map((tool) => (
                  <td key={tool} className="px-2 py-1.5 text-center">
                    <XCreatorsMatrixCell
                      filter={{ type, tool }}
                      count={
                        creators.creators.filter((creator) =>
                          matchesXCreatorFilter(creator, { type, tool }, competitorNames),
                        ).length
                      }
                      isSelected={selected?.type === type && selected.tool === tool}
                      onSelect={onSelect}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </XCreatorsBlock>
  )
}
