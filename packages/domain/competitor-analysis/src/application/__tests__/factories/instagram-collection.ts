import { createID } from '@domain/base'
import { some } from '@domain/competitor-analysis/application/__tests__/utils/some'
import {
  InstagramCollection,
  InstagramCollectionProps,
  InstagramOpenedBy,
} from '@domain/competitor-analysis/enterprise/entities/instagram-collection'

export function makeInstagramCollection(
  overrides: Partial<InstagramCollectionProps> = {},
): InstagramCollection {
  return InstagramCollection.create({
    projectId: createID(),
    startedAt: new Date('2026-12-26'),
    stepOneStartedAt: null,
    openedBy: some.valueBetween(...Object.values(InstagramOpenedBy)),
    createdAt: new Date(),
    ...overrides,
  })
}
