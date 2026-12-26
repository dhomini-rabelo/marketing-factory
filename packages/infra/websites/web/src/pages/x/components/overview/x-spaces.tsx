import { XSeal } from '@/pages/x/components/common/x-seal'
import { XBaseline } from '@/pages/x/components/overview/x-baseline'
import { XGaps } from '@/pages/x/components/overview/x-gaps'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XSpaces() {
  const { round } = useXRound()
  const { synthesis } = round

  return (
    <XOverviewSection
      title="Espaços para o Cally"
      seal={synthesis && <XSeal kind="reading" />}
    >
      {synthesis && <XGaps gaps={synthesis.gaps} />}
      <XBaseline />
    </XOverviewSection>
  )
}
