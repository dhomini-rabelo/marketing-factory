import { ID, UseCase, createID } from '@domain/base'
import { InstagramPartAlreadySavedError } from '@domain/competitor-analysis/application/errors/instagram-part-already-saved-error'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { CompetitorAnalysisRepos } from '@domain/competitor-analysis/application/types/repositories'
import { resolveInstagramCollection } from '@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection'
import {
  buildHashtag,
  buildLink,
  buildPage,
  buildProfile,
  buildSession,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/build-session-rows'
import {
  INSTAGRAM_FIRST_STEP,
  checkSessionBlock,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/check-session-block'
import type {
  InstagramLinkRecord,
  InstagramProfileRecord,
  InstagramSessionBlock,
  InstagramSessionRecord,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/instagram-session-block'
import {
  mergeHashtag,
  mergeLink,
  mergePage,
  mergeProfile,
  mergeRows,
  mergeSession,
} from '@domain/competitor-analysis/application/use-cases/instagram/save-instagram-session/merge-session-rows'
import { readPostCode } from '@domain/competitor-analysis/application/utils/read-post-code'
import { validateFieldIssues } from '@domain/competitor-analysis/application/validation/field-issues'
import { checkInstagramProfile } from '@domain/competitor-analysis/application/validation/instagram-profile'
import { InstagramCollection } from '@domain/competitor-analysis/enterprise/entities/instagram-collection'
import {
  InstagramRecordType,
  InstagramSession,
} from '@domain/competitor-analysis/enterprise/entities/instagram-session'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

interface Payload {
  projectId: string
  collectionId: string
  step: number
  number: number
  block: InstagramSessionBlock
}

type Response = { session: InstagramSession; wasCreated: boolean }

type PositionedRecord<Type extends InstagramRecordType> = {
  record: Extract<InstagramSessionRecord, { type: Type }>
  position: number
  path: string
}

export class SaveInstagramSessionUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      'project' | 'competitor' | 'instagramCollection' | 'instagramSession'
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId)

    await this.repos.project.getOrThrow(projectId)

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    })

    checkSessionBlock({ ...payload, collection })
    await this.validateRecords(projectId, payload.block.records)

    return this.saveDelivery(collection, payload)
  }

  private async validateRecords(
    projectId: ID,
    records: InstagramSessionRecord[],
  ): Promise<void> {
    const profiles = this.selectRecords(records, InstagramRecordType.PROFILE)

    const competitors = await this.repos.competitor.listByProject(projectId)
    const competitorIds = competitors.map((competitor) => competitor.id.toValue())

    validateFieldIssues([
      ...profiles.flatMap(({ record, position }) =>
        checkInstagramProfile({ profile: record, position }),
      ),
      ...profiles.map((profile) => this.checkCompetitor(profile, competitorIds)),
      ...this.selectRecords(records, InstagramRecordType.LINK).map((link) => this.checkLink(link)),
    ])
  }

  private checkCompetitor(
    { record, path }: { record: InstagramProfileRecord; path: string },
    competitorIds: string[],
  ): FieldIssue | null {
    if (!record.competitorId || competitorIds.includes(record.competitorId)) {
      return null
    }

    return {
      field: `${path}.competitorId`,
      code: FieldErrorCode.INVALID_OPTION,
      variables: competitorIds,
    }
  }

  private checkLink({
    record,
    path,
  }: {
    record: InstagramLinkRecord
    path: string
  }): FieldIssue | null {
    if (readPostCode(record.link)) {
      return null
    }

    return { field: `${path}.link`, code: CompetitorAnalysisErrorCode.INVALID_URL }
  }

  private async saveDelivery(
    collection: InstagramCollection,
    { step, number, block }: Payload,
  ): Promise<Response> {
    const owner = { collectionId: collection.id, step, sessionNumber: number }
    const storedSession = await this.repos.instagramSession.findSession({
      collectionId: collection.id,
      step,
      number,
    })
    const pages = await this.mergePages(owner, block)
    const hashtags = await this.mergeHashtags(collection.id, block.records)
    const profiles = await this.mergeProfiles(collection.id, block.records)
    const links = await this.mergeLinks(collection.id, block)
    const conflictingFields = [pages, hashtags, profiles, links].flatMap(
      (merge) => merge.conflictingFields,
    )

    if (conflictingFields.length > 0) {
      throw new InstagramPartAlreadySavedError(conflictingFields)
    }

    const session = mergeSession(storedSession, buildSession(owner, block))

    await this.repos.instagramSession.saveSession({
      collection: this.keepFirstStepDate(collection, { step, block }),
      session,
      pages: pages.rows,
      hashtags: hashtags.rows,
      profiles: profiles.rows,
      links: links.rows,
    })

    return { session, wasCreated: !storedSession }
  }

  private async mergePages(
    owner: { collectionId: ID; step: number; sessionNumber: number },
    block: InstagramSessionBlock,
  ) {
    return mergeRows({
      stored: await this.repos.instagramSession.listPages(owner.collectionId),
      delivered: block.pages.map((page, position) => ({
        row: buildPage(owner, page),
        path: `pages[${position}]`,
      })),
      readKey: (page) => [page.step, page.sessionNumber, page.number],
      merge: mergePage,
    })
  }

  private async mergeHashtags(collectionId: ID, records: InstagramSessionRecord[]) {
    return mergeRows({
      stored: await this.repos.instagramSession.listHashtags(collectionId),
      delivered: this.selectRecords(records, InstagramRecordType.HASHTAG).map(
        ({ record, path }) => ({ row: buildHashtag(collectionId, record), path }),
      ),
      readKey: (hashtag) => [hashtag.tag],
      merge: mergeHashtag,
    })
  }

  private async mergeProfiles(collectionId: ID, records: InstagramSessionRecord[]) {
    return mergeRows({
      stored: await this.repos.instagramSession.listProfiles(collectionId),
      delivered: this.selectRecords(records, InstagramRecordType.PROFILE).map(
        ({ record, path }) => ({ row: buildProfile(collectionId, record), path }),
      ),
      readKey: (profile) => [profile.handle],
      merge: mergeProfile,
    })
  }

  private async mergeLinks(collectionId: ID, block: InstagramSessionBlock) {
    const readAt = new Date(block.readAt)
    const delivered = this.selectRecords(block.records, InstagramRecordType.LINK).flatMap(
      ({ record, path }) => {
        const post = readPostCode(record.link)

        return post ? [{ row: buildLink({ collectionId, record, post, readAt }), path }] : []
      },
    )

    return mergeRows({
      stored: await this.repos.instagramSession.listLinks(collectionId),
      delivered,
      readKey: (link) => [link.origin, link.source, link.code],
      merge: mergeLink,
    })
  }

  private selectRecords<Type extends InstagramRecordType>(
    records: InstagramSessionRecord[],
    type: Type,
  ): PositionedRecord<Type>[] {
    return records.flatMap((record, position) =>
      record.type === type
        ? [
            {
              record: record as PositionedRecord<Type>['record'],
              position,
              path: `records[${position}]`,
            },
          ]
        : [],
    )
  }

  private keepFirstStepDate(
    collection: InstagramCollection,
    { step, block }: { step: number; block: InstagramSessionBlock },
  ): InstagramCollection {
    const startsFirstStep =
      step === INSTAGRAM_FIRST_STEP && collection.props.stepOneStartedAt === null

    if (!startsFirstStep) {
      return collection
    }

    return InstagramCollection.reference(collection.id, {
      ...collection.props,
      stepOneStartedAt: new Date(block.collectionStartedAt),
    })
  }
}
