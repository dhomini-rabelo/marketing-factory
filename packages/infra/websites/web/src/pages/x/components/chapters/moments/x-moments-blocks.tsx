import { XStageStatus } from '@/api/models/x'
import { XPartState } from '@/pages/x/components/common/x-part-state'

export function XMomentsBlocks() {
  return (
    <XPartState
      what="os acontecimentos que mexeram na conversa"
      stage={XStageStatus.NOT_STARTED}
      hasData={false}
    >
      {null}
    </XPartState>
  )
}
