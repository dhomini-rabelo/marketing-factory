import { ID } from '@domain/base'
import type { InstagramCount } from '@domain/competitor-analysis/enterprise/entities/instagram-answer'

export interface InstagramFinding {
  title: string
  detail: string | null
  postCodes: string[]
  counts: InstagramCount[]
}

export interface InstagramSummary {
  collectionId: ID
  updatedAt: Date
  title: string
  paragraph: string
  questionIds: string[]
  findings: InstagramFinding[]
}
