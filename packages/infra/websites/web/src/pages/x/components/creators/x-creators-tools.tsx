import { cn } from '@/layout/utils/styles'
import { X_TABLE_HEAD_CELL_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XCreatorsBlock } from '@/pages/x/components/creators/x-creators-block'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { toXCreatorsStage } from '@/pages/x/utils/x-creators'
import { countXCreatorTools } from '@/pages/x/utils/x-creators-tools'

type XCreatorsToolsProps = {
  creators: XCreatorsDocument
}

const TITLE = 'Ferramentas citadas'

export function XCreatorsTools({ creators }: XCreatorsToolsProps) {
  const { round } = useXRound()
  const tools = countXCreatorTools(
    creators.creators,
    round.expectedCompetitors.map((competitor) => competitor.name),
  )
  const withoutTool = creators.creators
    .flatMap((creator) => creator.videos)
    .filter((video) => video.tools.length === 0).length

  return (
    <XCreatorsBlock title={TITLE}>
      <XPartState
        what="ferramenta citada nos vídeos"
        stage={toXCreatorsStage(creators)}
        hasData={tools.length > 0}
      >
        <XTableCard>
        <div className="overflow-x-auto">
          <table aria-label={TITLE} className="w-full border-collapse text-left text-[12.5px]">
            <thead>
              <tr>
                <th scope="col" className={X_TABLE_HEAD_CELL_CLASS_NAME}>
                  Ferramenta
                </th>
                <th scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, 'text-right')}>
                  Vídeos
                </th>
                <th scope="col" className={cn(X_TABLE_HEAD_CELL_CLASS_NAME, 'pr-0 text-right')}>
                  Criadores
                </th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.name} className="border-t border-line">
                  <th scope="row" className="py-2 pr-2 font-bold [overflow-wrap:anywhere]">
                    {tool.name}
                  </th>
                  <td className="py-2 pr-2 text-right">{tool.videos}</td>
                  <td className="py-2 text-right">{tool.creators}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </XTableCard>
      </XPartState>
      {tools.length > 0 && withoutTool > 0 && (
        <p className="text-xs text-ink-3">Vídeos sem ferramenta citada: {withoutTool}</p>
      )}
    </XCreatorsBlock>
  )
}
