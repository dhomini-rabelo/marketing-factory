import { SynthesisFindingCard } from '@/pages/reddit/components/blocks/findings/synthesis-finding-card'
import type { Finding } from '@/pages/reddit/utils/research-view'

type SynthesisFindingsProps = {
  findings: Finding[]
}

export function SynthesisFindings({ findings }: SynthesisFindingsProps) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(280px,100%),1fr))] gap-3">
      {findings.map((finding) => (
        <SynthesisFindingCard key={finding.number} finding={finding} />
      ))}
    </div>
  )
}
