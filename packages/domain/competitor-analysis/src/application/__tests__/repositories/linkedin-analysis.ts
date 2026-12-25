import { ID } from '@domain/base'
import { LinkedinAnalysisRepository } from '@domain/competitor-analysis/application/repositories/linkedin-analysis'
import { LinkedinAnalysis } from '@domain/competitor-analysis/enterprise/entities/linkedin-analysis'

export class InMemoryLinkedinAnalysisRepository extends LinkedinAnalysisRepository {
  public items: LinkedinAnalysis[] = []

  async replaceForProject(
    analysis: LinkedinAnalysis,
  ): Promise<{ data: LinkedinAnalysis; wasCreated: boolean }> {
    const existing = this.items.find((item) => item.props.projectId.isEqual(analysis.props.projectId))

    if (!existing) {
      this.items.push(analysis)
      return { data: analysis, wasCreated: true }
    }

    const replaced = LinkedinAnalysis.reference(existing.id, analysis.props)
    this.items[this.items.indexOf(existing)] = replaced

    return { data: replaced, wasCreated: false }
  }

  async findByProject(projectId: ID): Promise<LinkedinAnalysis | null> {
    const found = this.items.find((item) => item.props.projectId.isEqual(projectId))

    return found ?? null
  }
}
