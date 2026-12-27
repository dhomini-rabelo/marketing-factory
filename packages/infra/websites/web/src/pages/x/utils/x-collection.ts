import { type XRound, XStage, XStageStatus } from '@/api/models/x'
import type { XLimits, XStages } from '@/api/models/x-competitor'

export type XOpenStage = {
  stage: XStage
  status: XStageStatus
}

export type XCollectionEntry = {
  label: string
  collectedAt: string
  limits: XLimits | null
  openStages: XOpenStage[]
}

export type XCollectionSummary = {
  postsSeen: number
  posts: number
  signals: number
  entries: XCollectionEntry[]
}

export function summarizeXCollection(round: XRound): XCollectionSummary {
  const { competitors, creators, category } = round
  const entries = listXCollectionEntries(round)

  return {
    postsSeen: sum(entries.map((entry) => entry.limits?.postsSeen ?? 0)),
    posts: countXSavedPosts(round),
    signals: sum([...competitors, creators, category].map((source) => source?.signals.length ?? 0)),
    entries,
  }
}

function listXCollectionEntries(round: XRound): XCollectionEntry[] {
  const { competitors, creators, category, synthesis } = round
  const entries: XCollectionEntry[] = competitors.map((competitor) => ({
    label: competitor.name,
    collectedAt: competitor.collectedAt,
    limits: competitor.limits,
    openStages: listOpenStages(competitor.stages),
  }))

  if (creators) {
    const { collectedAt, limits } = creators
    entries.push({ label: 'Criadores', collectedAt, limits, openStages: [] })
  }

  if (category) {
    const { collectedAt, limits } = category
    entries.push({ label: 'Categoria', collectedAt, limits, openStages: [] })
  }

  if (synthesis) {
    const { writtenAt } = synthesis
    entries.push({ label: 'Síntese', collectedAt: writtenAt, limits: null, openStages: [] })
  }

  return entries
}

function countXSavedPosts(round: XRound): number {
  const { competitors, creators, category } = round
  const saved = [
    ...competitors.flatMap(({ posts, mentions, representatives }) => [
      ...posts,
      ...mentions,
      ...representatives.flatMap((person) => person.posts),
    ]),
    ...(creators?.creators.flatMap((creator) => creator.videos) ?? []),
    ...(creators?.outOfFilter ?? []),
    ...(category?.requests ?? []),
  ]

  return new Set(saved.map((post) => post.url)).size
}

function listOpenStages(stages: XStages): XOpenStage[] {
  return Object.values(XStage)
    .map((stage) => ({ stage, status: stages[stage] }))
    .filter(({ status }) => status !== XStageStatus.DONE)
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0)
}
