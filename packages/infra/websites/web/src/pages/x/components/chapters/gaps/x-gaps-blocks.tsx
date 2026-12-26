import { XStageStatus } from '@/api/models/x'
import type { XSynthesisDocument } from '@/api/models/x-round-document'
import { XSaturated } from '@/pages/x/components/chapters/gaps/x-saturated'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XSeal } from '@/pages/x/components/common/x-seal'
import { XGaps } from '@/pages/x/components/overview/x-gaps'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'

type XGapsBlocksProps = {
  synthesis: XSynthesisDocument
}

export function XGapsBlocks({ synthesis }: XGapsBlocksProps) {
  const { gaps, promiseGap, saturated } = synthesis

  return (
    <>
      <p>
        <XSeal kind="reading" />
      </p>
      <XSpacesPart title="Espaços">
        <XPartState
          what="espaço sem dono"
          stage={XStageStatus.DONE}
          hasData={gaps.length > 0}
        >
          <XGaps gaps={gaps} />
        </XPartState>
      </XSpacesPart>
      <XSpacesPart title="Promessa que ninguém faz">
        <XPartState
          what="promessa que o público pede e nenhuma empresa faz"
          stage={XStageStatus.DONE}
          hasData={Boolean(promiseGap)}
        >
          <p className="rounded-3 bg-card px-3.5 py-2.5 text-[14px] font-semibold shadow-1 [overflow-wrap:anywhere]">
            {promiseGap}
          </p>
        </XPartState>
      </XSpacesPart>
      <XSpacesPart title="Já saturado">
        <XPartState
          what="assunto saturado"
          stage={XStageStatus.DONE}
          hasData={saturated.length > 0}
        >
          <XSaturated items={saturated} />
        </XPartState>
      </XSpacesPart>
    </>
  )
}
