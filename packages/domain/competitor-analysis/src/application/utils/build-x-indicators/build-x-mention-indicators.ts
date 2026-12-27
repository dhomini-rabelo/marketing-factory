import type { XAccount } from '@domain/competitor-analysis/application/utils/build-x-indicators/analyze-x-account'
import {
  XIndicator,
  XIndicatorUnit,
} from '@domain/competitor-analysis/application/utils/build-x-indicators/x-indicator'
import { makeXIndicator } from '@domain/competitor-analysis/application/utils/build-x-indicators/x-measure'
import {
  XMentionGroup,
  getXMentionGroup,
} from '@domain/competitor-analysis/application/utils/get-x-mention-group'
import {
  XBrandResponseStatus,
  XMention,
  XSpeakerInterest,
  XSpeakerRelation,
  XStage,
  XStageStatus,
  XSwitchStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const MAXIMUM_UNCHECKED_SHARE = 0.2
const MONTH_LENGTH = 'AAAA-MM'.length

export function buildXMentionIndicators(prefix: string, account: XAccount): XIndicator[] {
  const { mentions, signals, stages } = account.data
  const wasRead = stages[XStage.MENTIONS] === XStageStatus.DONE
  const wasChecked = stages[XStage.REPUTATION] === XStageStatus.DONE
  const count = (key: string, isKnown: boolean, matches: (mention: XMention) => boolean) =>
    makeXIndicator({
      key: `${prefix}/mentions/${key}`,
      unit: XIndicatorUnit.COUNT,
      measure: {
        value: isKnown ? mentions.filter(matches).length : null,
        sample: mentions.length,
      },
    })
  const months = [...new Set(mentions.map(readMonth))].sort()
  const groups = new Map(
    mentions.map((mention) => [mention, getXMentionGroup(mention, signals)]),
  )
  const complaints = mentions.filter(
    (mention) => groups.get(mention) === XMentionGroup.COMPLAINTS,
  )

  return [
    ...Object.values(XSpeakerInterest).map((interest) =>
      count(`interest/${interest}`, wasChecked, (item) => item.speaker?.interest === interest),
    ),
    ...Object.values(XSpeakerRelation).map((relation) =>
      count(`relation/${relation}`, wasChecked, (item) => item.speaker?.relation === relation),
    ),
    ...Object.values(XBrandResponseStatus).map((status) =>
      count(
        `brandResponse/${status}`,
        wasChecked,
        (item) => item.brandResponse?.status === status,
      ),
    ),
    ...Object.values(XSwitchStatus).map((status) =>
      count(`switch/${status}`, wasChecked, (item) => item.switch?.status === status),
    ),
    ...months.map((month) =>
      count(`month/${month}`, wasRead, (item) => readMonth(item) === month),
    ),
    ...Object.values(XMentionGroup).map((group) =>
      count(
        `group/${group}`,
        wasRead && (group !== XMentionGroup.SWITCHES || wasChecked),
        (item) => groups.get(item) === group,
      ),
    ),
    buildReplyRate(`${prefix}/mentions/replyRate/all`, mentions, wasChecked),
    buildReplyRate(`${prefix}/mentions/replyRate/complaints`, complaints, wasChecked),
  ]
}

function readMonth(mention: XMention): string {
  return mention.publishedAt.slice(0, MONTH_LENGTH)
}

function buildReplyRate(key: string, mentions: XMention[], wasChecked: boolean): XIndicator {
  const countStatus = (status: XBrandResponseStatus) =>
    mentions.filter((mention) => mention.brandResponse?.status === status).length
  const replied = countStatus(XBrandResponseStatus.REPLIED)
  const known = replied + countStatus(XBrandResponseStatus.NONE_PUBLIC)
  const isCovered =
    known > 0 && (mentions.length - known) / mentions.length <= MAXIMUM_UNCHECKED_SHARE
  const isUnfinishedZero = replied === 0 && !wasChecked

  return makeXIndicator({
    key,
    unit: XIndicatorUnit.PERCENT,
    measure: {
      value: isCovered && !isUnfinishedZero ? (replied * 100) / known : null,
      sample: known,
    },
  })
}
