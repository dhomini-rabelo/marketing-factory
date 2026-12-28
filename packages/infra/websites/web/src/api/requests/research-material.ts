import { apiFetch } from '@/api/client'
import type {
  ResearchMaterial,
  ResearchMaterialCounts,
  ResearchMaterialKind,
  ResearchMaterialPage,
  ResearchName,
} from '@/api/models/research-material'
import { API_ROUTES } from '@/api/routes'

export function getResearchMaterialCounts(projectId: string, research: ResearchName): Promise<ResearchMaterialCounts> {
  return apiFetch<ResearchMaterialCounts>(API_ROUTES.researchMaterials.counts(projectId, research))
}

export function getResearchMaterialPage(params: {
  projectId: string
  research: ResearchName
  kind: ResearchMaterialKind
  offset: number
}): Promise<ResearchMaterialPage> {
  const { projectId, research, kind, offset } = params
  return apiFetch<ResearchMaterialPage>(API_ROUTES.researchMaterials.items(projectId, research, kind, offset))
}

export function getResearchMaterial(
  projectId: string,
  research: ResearchName,
  materialId: string,
): Promise<ResearchMaterial> {
  return apiFetch<ResearchMaterial>(API_ROUTES.researchMaterials.item(projectId, research, materialId))
}
