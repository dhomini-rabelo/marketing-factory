import { Link, useParams } from 'react-router'
import { CompetitorApproval } from '@/api/models/competitor'
import { LockedPromptCard } from '@/layout/components/common/locked-prompt-card/locked-prompt-card'
import { PromptCard } from '@/layout/components/common/prompt-card/prompt-card'
import { useCompetitorsData } from '@/layout/hooks/api/use-competitors-data'
import { chooseXPrompt } from '@/layout/utils/prompts/build-x-prompt'
import { buildXChoicePrompt } from '@/pages/x/components/header/build-x-choice-prompt'
import { XEmptyChannel } from '@/pages/x/components/states/x-empty-channel'
import { XEmptySteps } from '@/pages/x/components/states/x-empty-steps'

const CARD_TITLE = 'Coleta do X'
const CARD_HINT = 'O Grok bot lê o X com a sua conta e grava a rodada aqui, um concorrente por vez.'

export function XEmpty() {
  const { projectId = '' } = useParams()
  const competitorsRequest = useCompetitorsData(projectId)
  const list = competitorsRequest.state.data
  const isLocked = list !== undefined && list.approval !== CompetitorApproval.APPROVED
  const promptText = buildXChoicePrompt(chooseXPrompt([], { startNew: false }), projectId)
  const card = { step: 1, title: CARD_TITLE, hint: CARD_HINT, promptText }

  if (!competitorsRequest.state.isFetched) {
    return null
  }

  return (
    <div className="mt-6 max-w-2xl">
      <p className="mb-4 text-ink-2">Nenhuma coleta do X gravada ainda</p>
      {isLocked ? (
        <>
          <p role="status" className="mb-4 rounded-2 bg-card px-4 py-3 text-sm font-semibold shadow-1">
            Aprove a lista de concorrentes antes de coletar o X.{' '}
            <Link to={`/projects/${projectId}/competitors`} className="underline">
              Ir para Concorrentes
            </Link>
          </p>
          <LockedPromptCard {...card} />
        </>
      ) : (
        <>
          <PromptCard {...card} copyLabel="Copiar prompt" variant="primary" />
          {list && <XEmptySteps names={list.competitors.map((competitor) => competitor.name)} />}
        </>
      )}
      <XEmptyChannel />
    </div>
  )
}
