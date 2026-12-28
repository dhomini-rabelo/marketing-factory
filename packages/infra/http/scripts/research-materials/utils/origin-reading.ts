import type { ResearchMaterialItem, ResearchName } from '@domain/competitor-analysis'

export type OriginReading = {
  research: ResearchName
  items: ResearchMaterialItem[]
  withheld: number
  withheldCopies: number
  emptyRows: number
  repeatedRows?: number
  alreadyCollected?: number
}
