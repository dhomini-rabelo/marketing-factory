import { isDeepStrictEqual } from 'node:util'
import { ID } from '@domain/base'
import {
  ResearchMaterialAddResult,
  ResearchMaterialCount,
  ResearchMaterialPage,
  ResearchMaterialPageQuery,
  ResearchMaterialRepository,
  ResearchMaterialSaveResult,
  ResearchMaterialScope,
} from '@domain/competitor-analysis/application/repositories/research-material'
import {
  ResearchMaterial,
  ResearchMaterialProps,
} from '@domain/competitor-analysis/enterprise/entities/research-material'

export class InMemoryResearchMaterialRepository extends ResearchMaterialRepository {
  public items: ResearchMaterial[] = []

  async saveMany(materials: ResearchMaterial[]): Promise<ResearchMaterialSaveResult> {
    const result = { created: 0, updated: 0 }

    for (const material of materials) {
      const index = this.findIndexByKey(material.props)

      if (index === -1) {
        this.items.push(material)
        result.created += 1
      } else {
        this.items[index] = ResearchMaterial.reference(this.items[index].id, material.props)
        result.updated += 1
      }
    }

    return result
  }

  async addMissing(materials: ResearchMaterial[]): Promise<ResearchMaterialAddResult> {
    const previousItems = [...this.items]
    const result: ResearchMaterialAddResult = { added: 0, alreadySaved: 0, conflicts: [] }

    for (const material of materials) {
      const saved = this.items[this.findIndexByKey(material.props)]

      if (!saved) {
        this.items.push(material)
        result.added += 1
      } else if (isDeepStrictEqual(this.toContent(saved.props), this.toContent(material.props))) {
        result.alreadySaved += 1
      } else {
        result.conflicts.push({
          research: saved.props.research,
          kind: saved.props.kind,
          id: saved.id.toValue(),
        })
      }
    }

    if (result.conflicts.length > 0) {
      this.items = previousItems
      return { ...result, added: 0 }
    }

    return result
  }

  async countByKind(scope: ResearchMaterialScope): Promise<ResearchMaterialCount[]> {
    const kinds = this.listByScope(scope).map((item) => item.props.kind)

    return [...new Set(kinds)]
      .sort()
      .map((kind) => ({ kind, count: kinds.filter((candidate) => candidate === kind).length }))
  }

  async listPage(query: ResearchMaterialPageQuery): Promise<ResearchMaterialPage> {
    const matching = this.listByScope(query)
      .filter((item) => item.props.kind === query.kind)
      .sort((first, second) => (first.props.itemKey < second.props.itemKey ? -1 : 1))

    return {
      items: matching.slice(query.offset, query.offset + query.limit).map((item) => {
        const { data: _data, ...summary } = item.props
        return { id: item.id, ...summary }
      }),
      total: matching.length,
    }
  }

  async findById(scope: ResearchMaterialScope & { id: ID }): Promise<ResearchMaterial | null> {
    return this.listByScope(scope).find((item) => item.id.isEqual(scope.id)) ?? null
  }

  private listByScope(scope: ResearchMaterialScope): ResearchMaterial[] {
    return this.items.filter(
      (item) => item.props.projectId.isEqual(scope.projectId) && item.props.research === scope.research,
    )
  }

  private findIndexByKey(props: ResearchMaterialProps): number {
    return this.items.findIndex(
      (item) =>
        item.props.projectId.isEqual(props.projectId) &&
        item.props.research === props.research &&
        item.props.kind === props.kind &&
        item.props.itemKey === props.itemKey,
    )
  }

  private toContent(props: ResearchMaterialProps) {
    return { title: props.title, link: props.link, collectedAt: props.collectedAt, data: props.data }
  }
}
