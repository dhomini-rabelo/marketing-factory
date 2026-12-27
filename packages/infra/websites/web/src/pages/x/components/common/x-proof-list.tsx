import { useState } from 'react'
import type { XEvidence } from '@/api/models/x-round-document'
import { XProofRow } from '@/pages/x/components/common/x-proof-row'
import { XSignalDrawer } from '@/pages/x/components/common/x-signal-drawer'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { resolveXProof } from '@/pages/x/utils/x-proofs'

type XProofListProps = {
  evidence: XEvidence[]
  competitor?: string
}

export function XProofList({ evidence, competitor }: XProofListProps) {
  const { round, indicators } = useXRound()
  const [openTopic, setOpenTopic] = useState<string | null>(null)

  return (
    <>
      <ul aria-label="Provas" className="grid gap-1.5 text-[13px]">
        {evidence.map((item, index) => (
          <li key={index}>
            <XProofRow
              proof={resolveXProof(item, { round, indicators, competitor })}
              onOpenSignal={setOpenTopic}
            />
          </li>
        ))}
      </ul>
      {openTopic !== null && (
        <XSignalDrawer topic={openTopic} onClose={() => setOpenTopic(null)} />
      )}
    </>
  )
}
