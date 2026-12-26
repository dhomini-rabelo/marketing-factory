import { XStageStatus } from '@/api/models/x'
import { XGapsBlocks } from '@/pages/x/components/chapters/gaps/x-gaps-blocks'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { isXGapsClosed, X_GAPS_MIN_COMPANIES } from '@/pages/x/utils/x-gaps'

export function XGapsChapter() {
  const { round } = useXRound()
  const { synthesis, competitors } = round

  const renderContent = () => {
    if (isXGapsClosed(round)) {
      return (
        <p className="text-[13px] text-ink-2">
          Entra com {X_GAPS_MIN_COMPANIES} empresas lidas. Hoje há {competitors.length}. Com
          menos, não dá para dizer que ninguém faz.
        </p>
      )
    }

    if (!synthesis) {
      return (
        <XPartState
          what="o que o mercado deixa sem dono"
          stage={XStageStatus.NOT_STARTED}
          hasData={false}
        >
          {null}
        </XPartState>
      )
    }

    return <XGapsBlocks synthesis={synthesis} />
  }

  return (
    <XChapter id="gaps">
      <p className="text-[13px] text-ink-2">Descreve o mercado. Não recomenda conteúdo.</p>
      {renderContent()}
    </XChapter>
  )
}
