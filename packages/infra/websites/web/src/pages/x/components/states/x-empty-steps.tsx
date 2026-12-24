import { describeXCollectTime, X_COLLECT_RISK } from '@/pages/x/utils/x-collect-time'

type XEmptyStepsProps = {
  names: string[]
}

export function XEmptySteps({ names }: XEmptyStepsProps) {
  return (
    <div className="mt-4 text-[13px] text-ink-2">
      <ol className="list-decimal space-y-1 pl-5">
        <li>Entre no X com a sua conta.</li>
        <li>Cole o prompt no Grok bot.</li>
        <li>Volte aqui para ver a rodada.</li>
      </ol>
      {names.length > 0 && <p className="mt-3">{describeXCollectTime(names)}</p>}
      <p className="mt-1">{X_COLLECT_RISK}</p>
    </div>
  )
}
