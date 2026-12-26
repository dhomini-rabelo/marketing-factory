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
        <div className="overflow-x-auto rounded-2 bg-card shadow-1">
          <table aria-label={TITLE} className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="text-[11.5px] text-ink-3">
                <th scope="col" className="px-3.5 py-2 font-semibold">
                  Ferramenta
                </th>
                <th scope="col" className="px-2 py-2 text-right font-semibold">
                  Vídeos
                </th>
                <th scope="col" className="px-3.5 py-2 text-right font-semibold">
                  Criadores
                </th>
              </tr>
            </thead>
            <tbody>
              {tools.map((tool) => (
                <tr key={tool.name} className="border-t border-line">
                  <th scope="row" className="px-3.5 py-1.5 font-bold [overflow-wrap:anywhere]">
                    {tool.name}
                  </th>
                  <td className="px-2 py-1.5 text-right">{tool.videos}</td>
                  <td className="px-3.5 py-1.5 text-right">{tool.creators}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </XPartState>
      {tools.length > 0 && withoutTool > 0 && (
        <p className="text-xs text-ink-3">Vídeos sem ferramenta citada: {withoutTool}</p>
      )}
    </XCreatorsBlock>
  )
}
