import { Link, useParams } from 'react-router'
import { LockedPromptCard } from '@/layout/components/common/locked-prompt-card/locked-prompt-card'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XDisabledCopyButton } from '@/pages/x/components/header/x-disabled-copy-button'
import { XListFailure } from '@/pages/x/components/header/x-list-failure'
import { XEmptyChannel } from '@/pages/x/components/states/x-empty-channel'
import { XEmptySteps } from '@/pages/x/components/states/x-empty-steps'
import { useXCollectAccess, XCollectAccess } from '@/pages/x/hooks/use-x-collect-access'

const CARD_TITLE = 'Coleta do X'
const CARD_HINT = 'O Grok bot lê o X com a sua conta e grava a rodada aqui, um concorrente por vez.'

export function XEmpty() {
  const { projectId = '' } = useParams()
  const { state, actions } = useXCollectAccess(projectId)
  const { access, list } = state
  const promptText = buildXChoicePrompt(chooseXPrompt([], { startNew: false }), projectId)
  const card = { step: 1, title: CARD_TITLE, hint: CARD_HINT, promptText }

  if (!state.isFetched) {
    return null
  }

  return (
    <div className="mt-6 max-w-2xl">
      <p className="mb-4 text-ink-2">Nenhuma coleta do X gravada ainda</p>
      {access === XCollectAccess.LOCKED && (
        <>
          <p role="status" className="mb-4 rounded-2 bg-card px-4 py-3 text-sm font-semibold shadow-1">
            Aprove a lista de concorrentes antes de coletar o X.{' '}
            <Link to={`/projects/${projectId}/competitors`} className="underline">
              Ir para Concorrentes
            </Link>
          </p>
          <LockedPromptCard {...card} />
        </>
      )}
      {list && access === XCollectAccess.OPEN && (
        <>
          <PromptCard {...card} copyLabel="Copiar prompt" variant="primary" />
          <XEmptySteps names={list.competitors.map((competitor) => competitor.name)} />
        </>
      )}
      {!list && (
        <>
          <XDisabledCopyButton label="Copiar prompt" />
          {access === XCollectAccess.FAILED && <XListFailure onRetry={actions.retry} />}
        </>
      )}
      <XEmptyChannel />
    </div>
  )
}
