import { FieldIssue } from '@domain/projects'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { normalizeXHandle } from '@domain/competitor-analysis/application/utils/x-handles'
import { toXReferenceKey } from '@domain/competitor-analysis/application/utils/x-url'
import {
  checkItemsLimit,
  checkOption,
  checkOptionalText,
  checkTextField,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import {
  X_MAX_LENGTH,
  checkXMinItems,
  checkXNumber,
  checkXPostUrl,
  checkXReference,
  checkXTextList,
  checkXUnique,
} from '@domain/competitor-analysis/application/validation/x-fields'
import { checkXDateTime } from '@domain/competitor-analysis/application/validation/x-round'
import { checkXEvidenceList } from '@domain/competitor-analysis/application/validation/x-synthesis/check-x-evidence'
import type { XSynthesisInput } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-input'
import type { XSynthesisReferences } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-references'
import {
  XOpening,
  XPostFormat,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import { XGapStrength } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

const TITLE_MAX_LENGTH = 160
const MAX_ITEMS = {
  conclusions: 6,
  gaps: 6,
  agenda: 8,
  scripts: 3,
  avoid: 5,
  creatorsToContact: 5,
  conversations: 10,
  toCheck: 5,
}
const MIN_SCENES = 3
const MAX_SCENES = 8

export function validateXSynthesis(input: {
  data: XSynthesisInput
  references: XSynthesisReferences
}): void {
  const { data, references } = input

  validateFieldIssues([
    checkXDateTime({ field: 'writtenAt', value: data.writtenAt }),
    checkOptionalInterpretation('promiseGap', data.promiseGap),
    ...checkConclusions(data.conclusions, references),
    ...checkGaps(data.gaps, references),
    ...checkAgenda(data.agenda, references),
    ...checkScripts(data.scripts, data.agenda.length),
    ...checkAvoid(data.avoid, references),
    ...checkCreatorsToContact(data.creatorsToContact, references),
    ...checkConversations(data.conversations, references),
  ])
}

function checkConclusions(
  conclusions: XSynthesisInput['conclusions'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('conclusions', conclusions.length),
    ...conclusions.flatMap((conclusion, index) => {
      const field = `conclusions[${index}]`

      return [
        checkTitle(`${field}.title`, conclusion.title),
        checkInterpretation(`${field}.support`, conclusion.support),
        checkInterpretation(`${field}.forUs`, conclusion.forUs),
        checkInterpretation(`${field}.limit`, conclusion.limit),
        ...checkXEvidenceList({
          field: `${field}.evidence`,
          evidence: conclusion.evidence,
          references,
        }),
      ]
    }),
  ]
}

function checkGaps(
  gaps: XSynthesisInput['gaps'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('gaps', gaps.length),
    ...gaps.flatMap((gap, index) => {
      const field = `gaps[${index}]`

      return [
        checkTitle(`${field}.title`, gap.title),
        checkInterpretation(`${field}.why`, gap.why),
        checkOption({
          field: `${field}.strength`,
          value: gap.strength,
          options: Object.values(XGapStrength),
        }),
        ...checkXEvidenceList({ field: `${field}.evidence`, evidence: gap.evidence, references }),
      ]
    }),
  ]
}

function checkAgenda(
  agenda: XSynthesisInput['agenda'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('agenda', agenda.length),
    ...agenda.flatMap((item, index) => {
      const field = `agenda[${index}]`

      return [
        checkTitle(`${field}.title`, item.title),
        checkOption({
          field: `${field}.format`,
          value: item.format,
          options: Object.values(XPostFormat),
        }),
        checkXNumber({ field: `${field}.durationSeconds`, value: item.durationSeconds }),
        checkOption({
          field: `${field}.opening`,
          value: item.opening,
          options: Object.values(XOpening),
        }),
        checkInterpretation(`${field}.successSignal`, item.successSignal),
        ...checkXEvidenceList({ field: `${field}.evidence`, evidence: item.evidence, references }),
      ]
    }),
  ]
}

function checkScripts(
  scripts: XSynthesisInput['scripts'],
  agendaLength: number,
): (FieldIssue | null)[] {
  return [
    checkListLimit('scripts', scripts.length),
    ...scripts.flatMap((script, index) => {
      const field = `scripts[${index}]`
      const agendaField = `${field}.agendaIndex`

      return [
        checkXNumber({ field: agendaField, value: script.agendaIndex }) ??
          checkXReference({ field: agendaField, isKnown: script.agendaIndex < agendaLength }),
        ...checkScenes(`${field}.scenes`, script.scenes),
        checkInterpretation(`${field}.measure`, script.measure),
        ...checkXTextList({
          field: `${field}.toCheck`,
          values: script.toCheck,
          maxItems: MAX_ITEMS.toCheck,
          maxLength: X_MAX_LENGTH.INTERPRETATION,
        }),
      ]
    }),
  ]
}

function checkScenes(
  field: string,
  scenes: XSynthesisInput['scripts'][number]['scenes'],
): (FieldIssue | null)[] {
  return [
    checkXMinItems({ field, count: scenes.length, minItems: MIN_SCENES }),
    checkItemsLimit({ field, count: scenes.length, maxItems: MAX_SCENES }),
    ...scenes.flatMap((scene, index) => [
      checkXNumber({ field: `${field}[${index}].startSecond`, value: scene.startSecond }),
      checkXNumber({
        field: `${field}[${index}].endSecond`,
        value: scene.endSecond,
        min: Math.max(0, scene.startSecond),
      }),
      checkInterpretation(`${field}[${index}].image`, scene.image),
      checkInterpretation(`${field}[${index}].line`, scene.line),
    ]),
  ]
}

function checkAvoid(
  avoid: XSynthesisInput['avoid'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('avoid', avoid.length),
    ...avoid.flatMap((item, index) => {
      const field = `avoid[${index}]`

      return [
        checkTitle(`${field}.title`, item.title),
        checkInterpretation(`${field}.reason`, item.reason),
        ...checkXEvidenceList({ field: `${field}.evidence`, evidence: item.evidence, references }),
      ]
    }),
  ]
}

function checkCreatorsToContact(
  creators: XSynthesisInput['creatorsToContact'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('creatorsToContact', creators.length),
    ...checkXUnique({
      keys: creators.map((creator) => normalizeXHandle(creator.handle)),
      toField: (index) => `creatorsToContact[${index}].handle`,
      code: CompetitorAnalysisErrorCode.DUPLICATED_NAME,
    }),
    ...creators.flatMap((creator, index) => {
      const field = `creatorsToContact[${index}]`
      const handleField = `${field}.handle`

      return [
        checkTextField({
          field: handleField,
          value: creator.handle,
          maxLength: X_MAX_LENGTH.NAME,
        }) ??
          checkXReference({
            field: handleField,
            isKnown: references.creatorHandles.has(normalizeXHandle(creator.handle)),
          }),
        checkInterpretation(`${field}.reason`, creator.reason),
        checkInterpretation(`${field}.approach`, creator.approach),
        checkOptionalInterpretation(`${field}.caution`, creator.caution),
      ]
    }),
  ]
}

function checkConversations(
  conversations: XSynthesisInput['conversations'],
  references: XSynthesisReferences,
): (FieldIssue | null)[] {
  return [
    checkListLimit('conversations', conversations.length),
    ...conversations.flatMap((conversation, index) => {
      const field = `conversations[${index}]`
      const urlField = `${field}.url`

      return [
        checkXPostUrl({ field: urlField, value: conversation.url }) ??
          checkXReference({
            field: urlField,
            isKnown: references.conversationKeys.has(toXReferenceKey(conversation.url)),
          }),
        checkInterpretation(`${field}.reason`, conversation.reason),
        checkTextField({
          field: `${field}.draftReply`,
          value: conversation.draftReply,
          maxLength: X_MAX_LENGTH.QUOTE,
        }),
        checkOptionalInterpretation(`${field}.caution`, conversation.caution),
      ]
    }),
  ]
}

function checkListLimit(
  field: keyof typeof MAX_ITEMS,
  count: number,
): FieldIssue | null {
  return checkItemsLimit({ field, count, maxItems: MAX_ITEMS[field] })
}

function checkTitle(field: string, value: string): FieldIssue | null {
  return checkTextField({ field, value, maxLength: TITLE_MAX_LENGTH })
}

function checkInterpretation(field: string, value: string): FieldIssue | null {
  return checkTextField({ field, value, maxLength: X_MAX_LENGTH.INTERPRETATION })
}

function checkOptionalInterpretation(field: string, value: string | null): FieldIssue | null {
  return checkOptionalText({ field, value, maxLength: X_MAX_LENGTH.INTERPRETATION })
}
