import { XStageStatus } from '@/api/models/x'
import { cn } from '@/layout/utils/styles'
import { XGapsBlocks } from '@/pages/x/components/chapters/gaps/x-gaps-blocks'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { isXGapsClosed, X_GAPS_MIN_COMPANIES } from '@/pages/x/utils/x-gaps'

export function XGapsChapter() {
  const { round } = useXRound()
  const { synthesis, competitors } = round
  const isClosed = isXGapsClosed(round)

  const renderContent = () => {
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
      <div className={cn('grid gap-1.5', X_EMPTY_CARD_CLASS_NAME)}>
        <p>Descreve o mercado. Não recomenda conteúdo.</p>
        {isClosed && (
          <p>
            Entra com {X_GAPS_MIN_COMPANIES} empresas lidas. Hoje há {competitors.length}. Com
            menos, não dá para dizer que ninguém faz.
          </p>
        )}
      </div>
      {!isClosed && renderContent()}
    </XChapter>
  )
}
