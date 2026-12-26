import { XStageStatus } from '@/api/models/x'
import { XChapter } from '@/pages/x/components/chapters/x-chapter'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XGaps } from '@/pages/x/components/overview/x-gaps'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XGapsChapter() {
  const { round } = useXRound()
  const { synthesis } = round

  return (
    <XChapter id="gaps">
      {synthesis ? (
        <>
          <p>
            <XSeal kind="reading" />
          </p>
          <XGaps gaps={synthesis.gaps} />
        </>
      ) : (
        <XPartState
          what="o que o mercado deixa sem dono"
          stage={XStageStatus.NOT_STARTED}
          hasData={false}
        >
          {null}
        </XPartState>
      )}
    </XChapter>
  )
}
