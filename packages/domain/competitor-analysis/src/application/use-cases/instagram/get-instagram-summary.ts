import { UseCase, createID } from '@domain/base'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import {
  InstagramMaterialRepos,
  loadInstagramMaterial,
} from '@domain/competitor-analysis/application/use-cases/instagram/load-instagram-material'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import {
  InstagramPostSource,
  InstagramResolvedCount,
  resolveInstagramCounts,
  resolveInstagramPostSources,
} from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-sources'
import type { InstagramCollectionMaterial } from '@domain/competitor-analysis/application/validation/instagram-sources'
import type { InstagramSummary } from '@domain/competitor-analysis/enterprise/entities/instagram-summary'

export type InstagramResolvedSummary = Omit<InstagramSummary, 'collectionId' | 'findings'> & {
  findings: {
    title: string
    detail: string | null
    posts: InstagramPostSource[]
    counts: InstagramResolvedCount[]
  }[]
}

export function resolveInstagramSummary(
  summary: InstagramSummary,
  material: InstagramCollectionMaterial,
): InstagramResolvedSummary {
  const { collectionId: _collectionId, findings, ...saved } = summary

  return {
    ...saved,
    findings: findings.map((finding) => ({
      title: finding.title,
      detail: finding.detail,
      posts: resolveInstagramPostSources(finding.postCodes, material),
      counts: resolveInstagramCounts(finding.counts),
    })),
  }
}

interface Payload {
  projectId: string
  collectionId: string
}

type Response = { summary: InstagramResolvedSummary | null }

export class GetInstagramSummaryUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: InstagramMaterialRepos &
      Pick<CompetitorAnalysisRepos, 'project' | 'instagramCollection' | 'instagramSummary'>,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })
    const summary = await this.repos.instagramSummary.find(collection.id)

    if (!summary) {
      return { summary: null }
    }

    const material = await loadInstagramMaterial(this.repos, collection.id)

    return { summary: resolveInstagramSummary(summary, material) }
  }
}
