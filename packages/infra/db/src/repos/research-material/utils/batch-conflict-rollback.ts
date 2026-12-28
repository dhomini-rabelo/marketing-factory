import type { ResearchMaterialAddResult } from '@domain/competitor-analysis'

export class BatchConflictRollback extends Error {
  constructor(readonly result: ResearchMaterialAddResult) {
    super('BatchConflictRollback')
  }
}
