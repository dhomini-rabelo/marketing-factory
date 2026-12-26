import { type XRoundSummary, XTool } from '@/api/models/x'
import { XRoundPicker } from '@/pages/x/components/header/x-round-picker'
import { useXRound } from '@/pages/x/contexts/x-round-context'

type XBarContentProps = {
  rounds: XRoundSummary[]
}

export function XBarContent({ rounds }: XBarContentProps) {
  const { summary } = useXRound()

  return (
    <>
      <XRoundPicker rounds={rounds} />
      {summary.tool === XTool.EXAMPLE ? (
        <span className="whitespace-nowrap rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand-deep">
          exemplo
        </span>
      ) : (
        <span className="whitespace-nowrap xl:max-[1400px]:hidden">
          {summary.savedCompetitorsCount} de {summary.expectedCompetitorsCount} empresas
        </span>
      )}
    </>
  )
}
