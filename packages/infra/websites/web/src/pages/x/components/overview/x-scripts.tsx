import type { XAgendaItem, XScript } from '@/api/models/x-round-document'
import { XReason } from '@/pages/x/components/common/x-reason'
import { XScriptRow } from '@/pages/x/components/overview/x-script-row'
import { XSpacesPart } from '@/pages/x/components/overview/x-spaces-part'

type XScriptsProps = {
  scripts: XScript[]
  agenda: XAgendaItem[]
}

export function XScripts({ scripts = [], agenda = [] }: XScriptsProps) {
  return (
    <XSpacesPart title="Roteiros">
      {scripts.length === 0 && <XReason field="scripts" />}
      {scripts.length > 0 && (
        <div className="min-w-0 rounded-3 bg-card text-[13px] shadow-1">
          {scripts.map((script, index) => (
            <XScriptRow
              key={index}
              script={script}
              title={agenda[script.agendaIndex]?.title ?? 'Pauta não gravada'}
            />
          ))}
        </div>
      )}
    </XSpacesPart>
  )
}
