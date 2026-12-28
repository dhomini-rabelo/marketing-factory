import type { Serialize, WithID } from '@domain/base'
import type {
  ResearchMaterial,
  ResearchMaterialProps,
  ResearchMaterialSummary,
} from '@domain/competitor-analysis'

export type ResearchMaterialHttp = Serialize<WithID<ResearchMaterialProps>>

export type ResearchMaterialListItemHttp = Omit<ResearchMaterialHttp, 'data'>

export class ResearchMaterialPresenter {
  static toHttp(material: ResearchMaterial): ResearchMaterialHttp {
    return {
      ...ResearchMaterialPresenter.toListItemHttp({ id: material.id, ...material.props }),
      data: material.props.data,
    }
  }

  static toListItemHttp(material: ResearchMaterialSummary): ResearchMaterialListItemHttp {
    return {
      id: material.id.toValue(),
      projectId: material.projectId.toValue(),
      research: material.research,
      kind: material.kind,
      itemKey: material.itemKey,
      title: material.title,
      link: material.link,
      collectedAt: material.collectedAt,
    }
  }
}
