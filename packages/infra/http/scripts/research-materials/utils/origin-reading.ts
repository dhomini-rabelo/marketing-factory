import type { ResearchMaterialItem, ResearchName } from '@domain/competitor-analysis'

export type OriginReading = {
  research: ResearchName
  items: ResearchMaterialItem[]
  withheld: number
  emptyRows: number
}
