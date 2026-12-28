import { ResearchStepWarning } from '@/layout/components/research/research-step-warning'

type AccountRiskWarningProps = {
  hasAccepted: boolean
  onToggle: () => void
}

export function AccountRiskWarning({ hasAccepted, onToggle }: AccountRiskWarningProps) {
  return (
    <>
      <ResearchStepWarning>
        A Meta proíbe coleta automática sem permissão escrita. A conta usada pode ser restringida ou
        perdida; é melhor não usar a conta principal da empresa.
      </ResearchStepWarning>
      <label className="flex items-center gap-2 text-[13px] font-semibold">
        <input type="checkbox" checked={hasAccepted} onChange={onToggle} />
        Li o aviso (libera o prompt do Grok)
      </label>
    </>
  )
}
