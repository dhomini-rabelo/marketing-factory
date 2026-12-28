import { createID } from '@domain/base'
import {
  ResearchMaterial,
  ResearchMaterialData,
  ResearchMaterialKind,
  ResearchMaterialSummary,
  ResearchName,
} from '@domain/competitor-analysis'
import { toEnumMember } from '@infra/db/repos/_base/enum-member'

export type ResearchMaterialSummaryRecord = {
  id: string
  projectId: string
  research: string
  kind: string
  itemKey: string
  title: string | null
  link: string | null
  collectedAt: string | null
}

export type ResearchMaterialRecord = ResearchMaterialSummaryRecord & { data: string }

export class ResearchMaterialMapper {
  static toPersistence(material: ResearchMaterial): ResearchMaterialRecord {
    return {
      id: material.id.toValue(),
      projectId: material.props.projectId.toValue(),
      research: material.props.research,
      kind: material.props.kind,
      itemKey: material.props.itemKey,
      title: material.props.title,
      link: material.props.link,
      collectedAt: material.props.collectedAt,
      data: JSON.stringify(material.props.data),
    }
  }

  static toDomain(record: ResearchMaterialRecord): ResearchMaterial {
    const { id, ...summary } = ResearchMaterialMapper.toSummary(record)

    return ResearchMaterial.reference(id, {
      ...summary,
      data: JSON.parse(record.data) as ResearchMaterialData,
    })
  }

  static toSummary(record: ResearchMaterialSummaryRecord): ResearchMaterialSummary {
    return {
      id: createID(record.id),
      projectId: createID(record.projectId),
      research: toEnumMember(ResearchName, record.research),
      kind: toEnumMember(ResearchMaterialKind, record.kind),
      itemKey: record.itemKey,
      title: record.title,
      link: record.link,
      collectedAt: record.collectedAt,
    }
  }
}
