import { XSeal } from '@/pages/x/components/common/x-seal'
import { XAgenda } from '@/pages/x/components/overview/x-agenda'
import { XBaseline } from '@/pages/x/components/overview/x-baseline'
import { XConversations } from '@/pages/x/components/overview/x-conversations'
import { XGaps } from '@/pages/x/components/overview/x-gaps'
import { XOverviewSection } from '@/pages/x/components/overview/x-overview-section'
import { XScripts } from '@/pages/x/components/overview/x-scripts'
import { useXRound } from '@/pages/x/contexts/x-round-context'

export function XSpaces() {
  const { round } = useXRound()
  const { synthesis } = round

  return (
    <XOverviewSection
      title="Espaços e pautas para o Cally"
      seal={synthesis && <XSeal kind="reading" />}
    >
      {synthesis && (
        <>
          <XGaps gaps={synthesis.gaps} />
          <XAgenda agenda={synthesis.agenda} />
          <XScripts scripts={synthesis.scripts} agenda={synthesis.agenda} />
          <XConversations conversations={synthesis.conversations} />
        </>
      )}
      <XBaseline />
    </XOverviewSection>
  )
}
