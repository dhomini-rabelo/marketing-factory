import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { normalizeXHandle } from '@domain/competitor-analysis/application/utils/x-handles'
import { getXPostNumber } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkMaxLength,
  checkOption,
  checkOptionalText,
  checkRequiredWhen,
  checkTextField,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXDate,
  checkXForbidden,
  checkXLink,
  checkXMinItems,
  checkXNumber,
  checkXPostUrl,
  checkXTextList,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXMetrics } from '@domain/competitor-analysis/application/validation/x-metrics'
import { checkXVideo } from '@domain/competitor-analysis/application/validation/x-video'
import {
  XContentLanguage,
  XCreatorType,
  XCreatorsDocument,
  XDisclosure,
  XVideoApproach,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const MAX_CREATORS = 30
const MAX_VIDEOS_PER_CREATOR = 5
const MAX_OPENED_VIDEOS = 12
const MAX_TOOLS = 10

type Creator = XInput<XCreatorsDocument>['creators'][number]
type CreatorVideo = Creator['videos'][number]

export function checkXCreators(creators: Creator[]): (FieldIssue | null)[] {
  const videos = creators.flatMap((creator, creatorIndex) =>
    creator.videos.map((video, videoIndex) => ({
      field: `creators[${creatorIndex}].videos[${videoIndex}]`,
      video,
    })),
  )

  return [
    checkItemsLimit({ field: 'creators', count: creators.length, maxItems: MAX_CREATORS }),
    checkItemsLimit({
      field: 'creators',
      count: videos.filter(({ video }) => video.opened).length,
      maxItems: MAX_OPENED_VIDEOS,
    }),
    ...checkXUnique({
      keys: creators.map((creator) => normalizeXHandle(creator.handle)),
      toField: (index) => `creators[${index}].handle`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...checkXUnique({
      keys: videos.map(({ video }) => getXPostNumber(video.url)),
      toField: (index) => `${videos[index].field}.url`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_POST,
    }),
    ...creators.flatMap((creator, index) => checkProfile(`creators[${index}]`, creator)),
    ...videos.flatMap(({ field, video }) => checkCreatorVideo(field, video)),
  ]
}

function checkProfile(field: string, creator: Creator): (FieldIssue | null)[] {
  return [
    checkTextField({
      field: `${field}.handle`,
      value: creator.handle,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkXLink({ field: `${field}.profileUrl`, value: creator.profileUrl }),
    checkOptionalText({
      field: `${field}.name`,
      value: creator.name,
      maxLength: X_MAX_LENGTH.NAME,
    }),
    checkOptionalText({
      field: `${field}.bio`,
      value: creator.bio,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkXNumber({ field: `${field}.followers`, value: creator.followers }),
    checkOption({
      field: `${field}.language`,
      value: creator.language,
      options: Object.values(XContentLanguage),
    }),
    checkOption({
      field: `${field}.type`,
      value: creator.type,
      options: Object.values(XCreatorType),
    }),
    checkTextField({
      field: `${field}.typeReason`,
      value: creator.typeReason,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkOptionalText({
      field: `${field}.angle`,
      value: creator.angle,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkOptionalText({
      field: `${field}.fitForUs`,
      value: creator.fitForUs,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkXMinItems({ field: `${field}.videos`, count: creator.videos.length, minItems: 1 }),
    checkItemsLimit({
      field: `${field}.videos`,
      count: creator.videos.length,
      maxItems: MAX_VIDEOS_PER_CREATOR,
    }),
  ]
}

function checkCreatorVideo(field: string, video: CreatorVideo): (FieldIssue | null)[] {
  return [
    checkXPostUrl({ field: `${field}.url`, value: video.url }),
    checkXDate({ field: `${field}.publishedAt`, value: video.publishedAt }),
    checkMaxLength({
      field: `${field}.text`,
      value: video.text,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    checkOptionalText({
      field: `${field}.textPt`,
      value: video.textPt,
      maxLength: X_MAX_LENGTH.LONG_TEXT,
    }),
    ...checkXMetrics({ field: `${field}.metrics`, metrics: video.metrics }),
    checkXNumber({ field: `${field}.durationSeconds`, value: video.durationSeconds }),
    checkXMinItems({ field: `${field}.tools`, count: video.tools.length, minItems: 1 }),
    ...checkXTextList({ field: `${field}.tools`, values: video.tools, maxItems: MAX_TOOLS }),
    checkOption({
      field: `${field}.approach`,
      value: video.approach,
      options: Object.values(XVideoApproach),
    }),
    checkOption({
      field: `${field}.disclosure`,
      value: video.disclosure,
      options: Object.values(XDisclosure),
    }),
    checkRequiredWhen({
      field: `${field}.disclosureEvidence`,
      value: video.disclosureEvidence,
      isRequired: video.disclosure === XDisclosure.DECLARED,
    }),
    checkOptionalText({
      field: `${field}.disclosureEvidence`,
      value: video.disclosureEvidence,
      maxLength: X_MAX_LENGTH.EVIDENCE,
    }),
    checkXNumber({ field: `${field}.repliesRead`, value: video.repliesRead }),
    ...(video.video ? checkXVideo({ field: `${field}.video`, video: video.video }) : []),
    ...(video.opened ? [] : checkClosedVideo(field, video)),
  ]
}

function checkClosedVideo(field: string, video: CreatorVideo): (FieldIssue | null)[] {
  return [
    checkXForbidden({
      field: `${field}.video`,
      isForbidden: video.video !== null,
      options: ['null'],
    }),
    checkXForbidden({
      field: `${field}.repliesRead`,
      isForbidden: video.repliesRead !== 0,
      options: ['0'],
    }),
  ]
}
