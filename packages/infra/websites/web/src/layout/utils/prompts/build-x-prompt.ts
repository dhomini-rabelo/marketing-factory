import { XRoundStatus, XTool, type XRoundSummary } from '@/api/models/x'
import {
  X_PROMPT_ACCOUNT_LIMITS,
  X_PROMPT_CATEGORY,
  X_PROMPT_CHECK_APP,
  X_PROMPT_COMPETITOR_FORMAT,
  X_PROMPT_COMPETITOR_READING,
  X_PROMPT_CONTINUE_OPENING,
  X_PROMPT_CREATORS,
  X_PROMPT_DATA_RULES,
  X_PROMPT_FINISH_PILOT_OPENING,
  X_PROMPT_PASSES,
  X_PROMPT_PILOT_END,
  X_PROMPT_READING_MODE,
  X_PROMPT_REPLACE_ROUND_STEP,
  X_PROMPT_SAVING,
  X_PROMPT_SEARCHES,
  X_PROMPT_START_FULL_OPENING,
  X_PROMPT_START_PILOT_OPENING,
  X_PROMPT_STOP_RULES,
  X_PROMPT_SYNTHESIS,
} from '@/layout/utils/prompts/x-prompt-text'

const NEW_ROUND_ID_PLACEHOLDER = 'ID'

const COMMON_RULES = [
  X_PROMPT_READING_MODE,
  X_PROMPT_ACCOUNT_LIMITS,
  X_PROMPT_STOP_RULES,
  X_PROMPT_CHECK_APP,
  X_PROMPT_SAVING,
  X_PROMPT_DATA_RULES,
  X_PROMPT_SEARCHES,
]

const COMPETITOR_DOCUMENT = [X_PROMPT_COMPETITOR_READING, X_PROMPT_COMPETITOR_FORMAT]

const EVERY_DOCUMENT = [
  X_PROMPT_PASSES,
  ...COMPETITOR_DOCUMENT,
  X_PROMPT_CATEGORY,
  X_PROMPT_CREATORS,
  X_PROMPT_SYNTHESIS,
]

export enum XPromptKind {
  START = 'start',
  FINISH_PILOT = 'finish_pilot',
  CONTINUE = 'continue',
}

export type XPromptChoice =
  | { kind: XPromptKind.START; pilot: boolean; replacedRoundId: string | null }
  | { kind: XPromptKind.FINISH_PILOT; roundId: string }
  | { kind: XPromptKind.CONTINUE; roundId: string }

type XPromptInput = {
  projectId: string
  apiUrl: string
}

type XStartPromptInput = XPromptInput & {
  pilot: boolean
  replacedRoundId: string | null
}

type XRoundPromptInput = XPromptInput & {
  roundId: string
}

type XPromptMarks = XPromptInput & {
  roundId: string
  replacedRoundId?: string
}

function isPilotDone(rounds: XRoundSummary[]): boolean {
  return rounds.some((round) => {
    const pilotName = round.expectedCompetitors[0]?.name

    return !round.missing.competitors.some((competitor) => competitor.name === pilotName)
  })
}

function findLatestRound(rounds: XRoundSummary[]): XRoundSummary | undefined {
  return [...rounds].sort(
    (first, second) => Date.parse(second.startedAt) - Date.parse(first.startedAt),
  )[0]
}

export function chooseXPrompt(
  rounds: XRoundSummary[],
  { startNew }: { startNew: boolean },
): XPromptChoice {
  const collectedRounds = rounds.filter((round) => round.tool === XTool.GROK_BOT)
  const latest = findLatestRound(collectedRounds)

  if (!latest) {
    return { kind: XPromptKind.START, pilot: true, replacedRoundId: null }
  }

  const pilotDone = isPilotDone(collectedRounds)

  if (startNew && latest.status === XRoundStatus.PARTIAL) {
    return { kind: XPromptKind.START, pilot: !pilotDone, replacedRoundId: latest.id }
  }

  if (latest.status === XRoundStatus.COMPLETE && !latest.staleSynthesis) {
    return { kind: XPromptKind.START, pilot: false, replacedRoundId: null }
  }

  if (!pilotDone) {
    return { kind: XPromptKind.FINISH_PILOT, roundId: latest.id }
  }

  return { kind: XPromptKind.CONTINUE, roundId: latest.id }
}

function composePrompt(
  sections: string[],
  { projectId, apiUrl, roundId, replacedRoundId = '' }: XPromptMarks,
): string {
  const projectUrl = `${apiUrl}/projects/${projectId}`
  const roundsUrl = `${projectUrl}/channels/x/rounds`
  const marks: Record<string, string> = {
    PROJETO: projectUrl,
    RODADAS: roundsUrl,
    RODADA: `${roundsUrl}/${roundId}`,
    ABANDONADA: replacedRoundId,
  }

  return sections
    .join('\n\n')
    .replace(/\{(PROJETO|RODADAS|RODADA|ABANDONADA)\}/g, (_, mark: string) => marks[mark])
}

function replaceFirstStep(opening: string): string {
  return opening.replace(/^1\. .*$/m, () => X_PROMPT_REPLACE_ROUND_STEP)
}

export function buildXStartPrompt({
  projectId,
  apiUrl,
  pilot,
  replacedRoundId,
}: XStartPromptInput): string {
  const opening = pilot ? X_PROMPT_START_PILOT_OPENING : X_PROMPT_START_FULL_OPENING
  const documents = pilot ? [...COMPETITOR_DOCUMENT, X_PROMPT_PILOT_END] : EVERY_DOCUMENT

  return composePrompt(
    [replacedRoundId ? replaceFirstStep(opening) : opening, ...COMMON_RULES, ...documents],
    {
      projectId,
      apiUrl,
      roundId: NEW_ROUND_ID_PLACEHOLDER,
      replacedRoundId: replacedRoundId ?? undefined,
    },
  )
}

export function buildXFinishPilotPrompt(input: XRoundPromptInput): string {
  return composePrompt(
    [X_PROMPT_FINISH_PILOT_OPENING, ...COMMON_RULES, ...COMPETITOR_DOCUMENT, X_PROMPT_PILOT_END],
    input,
  )
}

export function buildXContinuePrompt(input: XRoundPromptInput): string {
  return composePrompt([X_PROMPT_CONTINUE_OPENING, ...COMMON_RULES, ...EVERY_DOCUMENT], input)
}
