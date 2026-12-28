import {
  type XRound,
  type XRoundSummary,
  XMissingReason,
  XRoundStatus,
  XStage,
  XStageStatus,
  XTool,
} from '@/api/models/x'
import { XCollectionStatus, XCoverageStatus, XSearchStatus } from '@/api/models/x-competitor'
import type { XCreatorsDocument } from '@/api/models/x-round-document'
import { type XPromptChoice, XPromptKind } from '@/layout/utils/prompts/build-x-prompt'
import { X_STAGE_LABELS } from './x-labels'

export enum XBannerKind {
  NOTHING_SAVED = 'nothing_saved',
  OLD_SAMPLE = 'old_sample',
  INTERRUPTED = 'interrupted',
  PILOT_RUNNING = 'pilot_running',
  PILOT_ONLY = 'pilot_only',
  PARTIAL = 'partial',
}

export type XBanner = {
  kind: XBannerKind
  text: string
}

export type XCollectState = 'not-done' | 'partial' | 'done' | 'outdated'

export const X_WAITS_FOR_PILOT = 'Ainda não coletado: entra depois que você conferir o piloto'

export function sortXRounds(rounds: XRoundSummary[]): XRoundSummary[] {
  return [...rounds].sort(
    (first, second) =>
      Date.parse(second.startedAt) - Date.parse(first.startedAt) ||
      Date.parse(second.createdAt) - Date.parse(first.createdAt),
  )
}

export function selectXRound(
  rounds: XRoundSummary[],
  roundId: string | null,
): XRoundSummary | null {
  const sortedRounds = sortXRounds(rounds)
  const selected = roundId ? sortedRounds.find((round) => round.id === roundId) : sortedRounds[0]
  return selected ?? null
}

export function describeXRoundPosition(rounds: XRoundSummary[], roundId: string): string {
  const sortedRounds = sortXRounds(rounds)
  const index = sortedRounds.findIndex((round) => round.id === roundId)
  const position = `Rodada ${sortedRounds.length - index} de ${sortedRounds.length}`
  return index === 0 ? `${position} · a última` : position
}

export function findXLastCompleteRound(
  rounds: XRoundSummary[],
  selected: XRoundSummary,
): XRoundSummary | null {
  const sortedRounds = sortXRounds(rounds)

  if (sortedRounds[0]?.id !== selected.id || selected.status !== XRoundStatus.PARTIAL) {
    return null
  }

  const complete = sortedRounds.find(
    (round) => round.tool === selected.tool && round.status === XRoundStatus.COMPLETE,
  )

  return complete ?? null
}

export function findXLastCollection(rounds: XRoundSummary[]): XRoundSummary | undefined {
  return sortXRounds(rounds).find((round) => round.tool === XTool.GROK_BOT)
}

export function canStartNewXCollection(rounds: XRoundSummary[]): boolean {
  return findXLastCollection(rounds)?.status === XRoundStatus.PARTIAL
}

export function getXCollectState(rounds: XRoundSummary[]): XCollectState {
  const lastCollection = findXLastCollection(rounds)

  if (!lastCollection) {
    return 'not-done'
  }

  if (lastCollection.status === XRoundStatus.PARTIAL) {
    return 'partial'
  }

  return lastCollection.staleSynthesis ? 'outdated' : 'done'
}

export function describeXPromptChoice(choice: XPromptChoice): string {
  if (choice.kind === XPromptKind.FINISH_PILOT) {
    return 'termina o piloto'
  }

  if (choice.kind === XPromptKind.CONTINUE) {
    return 'continua a coleta'
  }

  return choice.pilot ? 'começa pelo piloto' : 'abre uma nova rodada'
}

export function getXBanner(round: XRound, rounds: XRoundSummary[]): XBanner | null {
  if (hasNothingSaved(round)) {
    return { kind: XBannerKind.NOTHING_SAVED, text: 'Coleta aberta, nada gravado ainda' }
  }

  if (round.tool === XTool.CLAUDE_CODE) {
    return {
      kind: XBannerKind.OLD_SAMPLE,
      text: 'Amostra anterior, lida sem login. Não segue o método de 12 meses.',
    }
  }

  if (round.status === XRoundStatus.COMPLETE) {
    return null
  }

  return getInterruptedBanner(round) ?? getPilotBanner(round, rounds) ?? getPartialBanner(round)
}

export function describeXEmptyCreators(creators: XCreatorsDocument): string | null {
  if (creators.creators.length > 0) {
    return null
  }

  if (creators.status === XCollectionStatus.COMPLETE) {
    return 'Nenhum criador com vídeo em português ou inglês nos últimos 12 meses. Isso é um resultado: as buscas foram feitas.'
  }

  const pending = creators.searches.filter((search) => search.status !== XSearchStatus.DONE)
  const missing = pending.length === 1 ? 'Falta 1 busca.' : `Faltam ${pending.length} buscas.`
  return pending.length > 0 ? `Nenhum criador até agora. ${missing}` : 'Nenhum criador até agora.'
}

function hasNothingSaved(round: XRound): boolean {
  const { creators, category, synthesis } = round.missing

  return (
    round.savedCompetitorsCount === 0 &&
    creators === XMissingReason.NOT_SAVED &&
    category === XMissingReason.NOT_SAVED &&
    synthesis === XMissingReason.NOT_SAVED
  )
}

function getInterruptedBanner(round: XRound): XBanner | null {
  const place = findInterruption(round)

  return place
    ? {
        kind: XBannerKind.INTERRUPTED,
        text: `A coleta parou em ${place}. O que já foi lido está gravado. Copie o prompt para continuar.`,
      }
    : null
}

function findInterruption(round: XRound): string | null {
  for (const competitor of round.competitors) {
    const stage = Object.values(XStage).find(
      (candidate) => competitor.stages[candidate] === XStageStatus.INTERRUPTED,
    )

    if (stage) {
      return `${competitor.name}: ${X_STAGE_LABELS[stage]}`
    }

    if (competitor.coverage.some((item) => item.status === XCoverageStatus.INTERRUPTED)) {
      return `${competitor.name}: ${X_STAGE_LABELS[XStage.BEST]}`
    }

    if (competitor.mentionSearches.some((item) => item.status === XSearchStatus.INTERRUPTED)) {
      return `${competitor.name}: ${X_STAGE_LABELS[XStage.MENTIONS]}`
    }
  }

  if (round.creators?.searches.some((item) => item.status === XSearchStatus.INTERRUPTED)) {
    return 'Criadores: buscas'
  }

  if (round.category?.searches.some((item) => item.status === XSearchStatus.INTERRUPTED)) {
    return 'Categoria: buscas'
  }

  return null
}

function joinXList(items: string[]): string {
  return items.join(', ').replace(/, (?=[^,]*$)/, ' e ')
}

function getPilotBanner(round: XRound, rounds: XRoundSummary[]): XBanner | null {
  const [first] = round.expectedCompetitors
  const [saved] = round.competitors
  const isOnlyFirst = round.savedCompetitorsCount === 1 && saved?.name === first?.name
  const wasPilotDone = sortXRounds(rounds).some(
    (other) =>
      other.id !== round.id &&
      other.tool === round.tool &&
      Date.parse(other.startedAt) < Date.parse(round.startedAt) &&
      hasComplete(other, first.normalizedName),
  )

  if (!isOnlyFirst || wasPilotDone) {
    return null
  }

  const pending = Object.values(XStage)
    .filter((stage) => saved.stages[stage] !== XStageStatus.DONE)
    .map((stage) => X_STAGE_LABELS[stage])

  if (!hasComplete(round, first.normalizedName)) {
    return {
      kind: XBannerKind.PILOT_RUNNING,
      text: `Piloto em andamento. Ainda falta ler, sobre o ${first.name}: ${joinXList(pending)}.`,
    }
  }

  return {
    kind: XBannerKind.PILOT_ONLY,
    text: `1 de ${round.expectedCompetitorsCount} gravado. Confira o ${first.name} e copie o prompt para continuar.`,
  }
}

function hasComplete(round: XRoundSummary, normalizedName: string): boolean {
  const competitor = round.expectedCompetitors.find(
    (expected) => expected.normalizedName === normalizedName,
  )

  return (
    competitor !== undefined &&
    !round.missing.competitors.some((missing) => missing.name === competitor.name)
  )
}

function getPartialBanner(round: XRound): XBanner {
  const { missing, savedCompetitorsCount, expectedCompetitorsCount } = round
  const items = missing.competitors.map((competitor) =>
    competitor.reason === XMissingReason.PARTIAL ? `${competitor.name} (parcial)` : competitor.name,
  )

  if (missing.creators) {
    items.push('criadores')
  }

  if (missing.category) {
    items.push('categoria')
  }

  if (missing.synthesis) {
    items.push('síntese')
  }

  return {
    kind: XBannerKind.PARTIAL,
    text: `${savedCompetitorsCount} de ${expectedCompetitorsCount} concorrentes gravados. Falta: ${items.join(', ')}.`,
  }
}
