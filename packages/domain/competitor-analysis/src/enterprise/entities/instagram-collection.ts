import { Entity, ID } from '@domain/base'

export enum InstagramOpenedBy {
  GROK_LOGIN_READING = 'grok-login-reading',
  EXTERNAL_PAGES = 'external-pages',
}

export enum InstagramStepStatus {
  NOT_STARTED = 'not-started',
  HALF = 'half',
  DONE = 'done',
}

export enum InstagramCollectionStatus {
  COMPLETE = 'complete',
  PARTIAL = 'partial',
}

export const INSTAGRAM_PAGE_LIMITS = {
  grok: 120,
  claudeInstagram: 500,
  external: 100,
}

export interface InstagramCollectionProps {
  projectId: ID
  startedAt: Date
  stepOneStartedAt: Date | null
  openedBy: InstagramOpenedBy
  createdAt: Date
}

export class InstagramCollection extends Entity<InstagramCollectionProps> {
  static create(props: InstagramCollectionProps) {
    return new InstagramCollection(props)
  }

  static reference(id: ID, props: InstagramCollectionProps) {
    return new InstagramCollection(props, id)
  }
}
