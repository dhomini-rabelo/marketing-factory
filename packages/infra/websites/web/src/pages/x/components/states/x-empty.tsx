import { useParams } from 'react-router'
import { XEmptyChannel } from '@/pages/x/components/states/x-empty-channel'
import { XEmptyLocked } from '@/pages/x/components/states/x-empty-locked'
import { XEmptyPending } from '@/pages/x/components/states/x-empty-pending'
import { XEmptyReady } from '@/pages/x/components/states/x-empty-ready'
import { useXCollectAccess, XCollectAccess } from '@/pages/x/hooks/use-x-collect-access'
import { X_EMPTY_ID } from '@/pages/x/utils/x-empty'

export function XEmpty() {
  const { projectId = '' } = useParams()
  const { state, actions } = useXCollectAccess(projectId)
  const { access, list } = state

  if (!state.isFetched) {
    return null
  }

  return (
    <div className="mt-5">
      <section aria-labelledby={`${X_EMPTY_ID}-title`} className="grid gap-3">
        <header className="flex flex-wrap items-baseline gap-x-2.5 border-b-2 border-ink pb-1.5">
          <h2
            id={`${X_EMPTY_ID}-title`}
            className="font-brand text-[22px] font-extrabold leading-tight tracking-[-0.02em]"
          >
            Comece pela pesquisa do X
          </h2>
          <p className="text-[12.5px] text-ink-3">ainda não há rodada</p>
        </header>
        {list && access === XCollectAccess.LOCKED && <XEmptyLocked />}
        {list && access === XCollectAccess.OPEN && (
          <XEmptyReady names={list.competitors.map((competitor) => competitor.name)} />
        )}
        {!list && (
          <XEmptyPending isFailed={access === XCollectAccess.FAILED} onRetry={actions.retry} />
        )}
      </section>
      <div className="max-w-2xl">
        <XEmptyChannel />
      </div>
    </div>
  )
}
