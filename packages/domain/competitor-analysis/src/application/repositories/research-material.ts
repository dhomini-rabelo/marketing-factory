import { ID } from '@domain/base'
import {
  ResearchMaterial,
  ResearchMaterialKind,
  ResearchMaterialSummary,
  ResearchName,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

export type ResearchMaterialScope = { projectId: ID; research: ResearchName }

export type ResearchMaterialPageQuery = ResearchMaterialScope & {
  kind: ResearchMaterialKind
  offset: number
  limit: number
}

export type ResearchMaterialPage = { items: ResearchMaterialSummary[]; total: number }

export type ResearchMaterialCount = { kind: ResearchMaterialKind; count: number }

export type ResearchMaterialSaveResult = { created: number; updated: number }

export type ResearchMaterialConflict = {
  research: ResearchName
  kind: ResearchMaterialKind
  id: string
}

export type ResearchMaterialAddResult = {
  added: number
  alreadySaved: number
  conflicts: ResearchMaterialConflict[]
}

export abstract class ResearchMaterialRepository {
  abstract saveMany(materials: ResearchMaterial[]): Promise<ResearchMaterialSaveResult>
  abstract addMissing(materials: ResearchMaterial[]): Promise<ResearchMaterialAddResult>
  abstract countByKind(scope: ResearchMaterialScope): Promise<ResearchMaterialCount[]>
  abstract listPage(query: ResearchMaterialPageQuery): Promise<ResearchMaterialPage>
  abstract findById(scope: ResearchMaterialScope & { id: ID }): Promise<ResearchMaterial | null>
}
