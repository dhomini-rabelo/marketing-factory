import { cn } from '@/layout/utils/styles'
import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XStage, XStageStatus, type XCompetitor } from '@/api/models/x'
import { XSwitchStatus, type XSwitch } from '@/api/models/x-competitor'
import {
  XMentionGroupSection,
  type XMentionGroupProps,
} from '@/pages/x/components/chapters/mentions/x-mention-group'

type XMentionSwitchesProps = Pick<
  XMentionGroupProps,
  | 'title'
  | 'showAllLabel'
  | 'entries'
  | 'selectedTopic'
  | 'showsCompany'
  | 'isFocusActive'
  | 'isFocused'
> & {
  unchecked: XCompetitor[]
}

export function XMentionSwitches({ unchecked, ...section }: XMentionSwitchesProps) {
  const { entries, showsCompany } = section
  const names = unchecked.map((competitor) => competitor.name).join(', ')
  const isInterrupted = entries.some(
    (entry) => entry.competitor.stages[XStage.REPUTATION] === XStageStatus.INTERRUPTED,
  )

  return (
    <XMentionGroupSection
      {...section}
      isByTopic={false}
      renderCardContent={({ mention }) => mention.switch && <XSwitchPath {...mention.switch} />}
    >
      {(unchecked.length > 0 || isInterrupted) && (
        <div className={cn(X_EMPTY_CARD_CLASS_NAME, 'grid gap-1')}>
          {unchecked.length > 0 && (
            <p>
              {entries.length === 0 && !showsCompany
                ? 'Ainda não conferido'
                : `Ainda não conferido: ${names}`}
            </p>
          )}
          {isInterrupted && <p className="text-[12px] text-ink-3">leitura interrompida</p>}
        </div>
      )}
    </XMentionGroupSection>
  )
}

function XSwitchPath({ from, to, reason, status }: XSwitch) {
  return (
    <dl className="grid gap-1 rounded-2 border border-line px-2.5 py-2 text-[13px]">
      <div>
        <dt className="sr-only">De, para</dt>
        <dd className="text-[15px] font-bold">
          {from} → {to ?? 'destino não dito'}
        </dd>
      </div>
      <div className="flex flex-wrap gap-1">
        <dt className="text-ink-2">Situação:</dt>
        <dd>{status === XSwitchStatus.SWITCHED ? 'já trocou' : 'ameaça trocar'}</dd>
      </div>
      <div className="flex flex-wrap gap-1">
        <dt className="text-ink-2">Motivo:</dt>
        <dd>{reason ?? 'não dito'}</dd>
      </div>
    </dl>
  )
}
