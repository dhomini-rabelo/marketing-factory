import { ID } from '@domain/base'
import { LinkedinCompetitorRepository } from '@domain/competitor-analysis/application/repositories/linkedin-competitor'
import { LinkedinCompetitorData } from '@domain/competitor-analysis/enterprise/entities/linkedin-competitor-data'

export class InMemoryLinkedinCompetitorRepository extends LinkedinCompetitorRepository {
  public items: LinkedinCompetitorData[] = []

  async replaceForCompetitor(
    data: LinkedinCompetitorData,
  ): Promise<{ data: LinkedinCompetitorData; wasCreated: boolean }> {
    const existing = this.items.find((item) => this.isSameCompetitor(item, data))

    if (!existing) {
      this.items.push(data)
      return { data, wasCreated: true }
    }

    const replaced = LinkedinCompetitorData.reference(existing.id, data.props)
    this.items[this.items.indexOf(existing)] = replaced

    return { data: replaced, wasCreated: false }
  }

  async findByCompetitor(
    projectId: ID,
    normalizedName: string,
  ): Promise<LinkedinCompetitorData | null> {
    const found = this.items.find(
      (item) =>
        item.props.projectId.isEqual(projectId) && item.props.normalizedName === normalizedName,
    )

    return found ?? null
  }

  async listByProject(projectId: ID): Promise<LinkedinCompetitorData[]> {
    return this.items.filter((item) => item.props.projectId.isEqual(projectId))
  }

  private isSameCompetitor(first: LinkedinCompetitorData, second: LinkedinCompetitorData): boolean {
    return (
      first.props.projectId.isEqual(second.props.projectId) &&
      first.props.normalizedName === second.props.normalizedName
    )
  }
}
