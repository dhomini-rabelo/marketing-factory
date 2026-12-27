import { Entity, ID } from '@domain/base'

export const X_COLLECTION_FORMAT = 2

export enum XTool {
  GROK_BOT = 'grok-bot',
  CLAUDE_CODE = 'claude-code',
  EXAMPLE = 'example',
}

export enum XRoundStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export type XExpectedCompetitor = {
  name: string
  normalizedName: string
}

export interface XRoundProps {
  projectId: ID
  tool: XTool
  startedAt: string
  note: string | null
  expectedCompetitors: XExpectedCompetitor[]
  createdAt: Date
}

export class XRound extends Entity<XRoundProps> {
  static create(props: XRoundProps) {
    return new XRound(props)
  }

  static reference(id: ID, props: XRoundProps) {
    return new XRound(props, id)
  }
}
