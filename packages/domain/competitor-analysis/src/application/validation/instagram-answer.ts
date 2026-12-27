import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { checkCertainty } from '@domain/competitor-analysis/application/validation/instagram-certainty'
import {
  checkCounts,
  checkPatternCounts,
  checkWrittenCounts,
} from '@domain/competitor-analysis/application/validation/instagram-counts'
import {
  checkSources,
  findInstagramFact,
  InstagramCollectionMaterial,
  listPostReferences,
  listSourceReferences,
  listVisualSourceReferences,
} from '@domain/competitor-analysis/application/validation/instagram-sources'
import {
  checkItemsLimit,
  checkOption,
  validateFieldIssues,
} from '@domain/competitor-analysis/application/validation/field-issues'
import { checkPersonHandle } from '@domain/competitor-analysis/application/validation/person-handle'
import { removeRepeated } from '@domain/competitor-analysis/application/utils/remove-repeated'
import {
  InstagramAnswer,
  InstagramAnswerState,
  InstagramSources,
  InstagramVisual,
} from '@domain/competitor-analysis/enterprise/entities/instagram-answer'
import {
  INSTAGRAM_CENTRAL_QUESTION_IDS,
  INSTAGRAM_QUESTION_IDS,
} from '@domain/competitor-analysis/enterprise/entities/instagram-question'
import { FieldErrorCode, FieldIssue } from '@domain/projects'

type WrittenText = { field: string; value: string | null }

export function validateInstagramQuestionId(questionId: string): void {
  validateFieldIssues([
    checkOption({ field: 'questionId', value: questionId, options: INSTAGRAM_QUESTION_IDS }),
  ])
}

export function validateInstagramAnswer(input: {
  answer: InstagramAnswer
  material: InstagramCollectionMaterial
}): void {
  const { answer, material } = input

  validateFieldIssues([
    ...checkStateShape(answer),
    ...checkQuoteTexts(answer.visuals),
    ...checkSources({ references: listAnswerReferences(answer), material }),
    ...checkCounts({ field: 'counts', counts: answer.counts, material }),
    ...checkPatternCounts({ field: 'patterns', patterns: answer.patterns, counts: answer.counts }),
    ...checkWrittenCounts({
      texts: listCountedTexts(answer),
      counts: answer.counts,
      citedFacts: listCitedSources(answer).facts.flatMap((factId) => {
        const found = findInstagramFact(material, factId)

        return found === null ? [] : [found.fact]
      }),
    }),
    checkAnswerCertainty(input),
    ...listAllTexts(answer).map((text) =>
      checkPersonHandle({ field: text.field, value: text.value ?? '' }),
    ),
  ])
}

export function listCitedSources(
  answer: Pick<InstagramAnswer, 'sources' | 'visuals'>,
): Omit<InstagramSources, 'comments'> {
  const cited = [
    ...listSourceReferences('sources', answer.sources),
    ...listVisualSourceReferences('visuals', answer.visuals),
  ].map(({ source }) => source)

  return {
    posts: removeRepeated(cited.flatMap((source) => ('post' in source ? [source.post] : []))),
    facts: removeRepeated(cited.flatMap((source) => ('fact' in source ? [source.fact] : []))),
    creators: removeRepeated(
      cited.flatMap((source) => ('creator' in source ? [source.creator] : [])),
    ),
    profiles: removeRepeated(
      cited.flatMap((source) => ('profile' in source ? [source.profile] : [])),
    ),
  }
}

function checkStateShape(answer: InstagramAnswer): (FieldIssue | null)[] {
  const isUnanswered = answer.state === InstagramAnswerState.UNANSWERED
  const isCentral = INSTAGRAM_CENTRAL_QUESTION_IDS.includes(answer.questionId)
  const needsShortAnswer = isCentral && !isUnanswered

  return [
    needsShortAnswer
      ? requireWhen('shortAnswer', !answer.shortAnswer?.trim())
      : refuseValue('shortAnswer', answer.shortAnswer),
    ...(isUnanswered ? checkUnansweredShape(answer) : checkAnsweredShape(answer)),
  ]
}

function checkAnsweredShape(answer: InstagramAnswer): (FieldIssue | null)[] {
  return [
    requireWhen('answers', answer.answers.length === 0),
    requireWhen('certainty', answer.certainty === null),
    requireWhen('sources', !hasSources(answer.sources)),
  ]
}

function checkUnansweredShape(answer: InstagramAnswer): (FieldIssue | null)[] {
  return [
    checkItemsLimit({ field: 'answers', count: answer.answers.length, maxItems: 0 }),
    refuseValue('certainty', answer.certainty),
    requireWhen('unanswered', answer.unanswered.length === 0),
  ]
}

function checkQuoteTexts(visuals: InstagramVisual[]): (FieldIssue | null)[] {
  return visuals.flatMap((visual, position) =>
    visual.kind === 'quotes'
      ? visual.quotes.map((quote, quotePosition) =>
          'fact' in quote.source
            ? refuseValue(`visuals[${position}].quotes[${quotePosition}].text`, quote.text)
            : null,
        )
      : [],
  )
}

function checkAnswerCertainty(input: {
  answer: InstagramAnswer
  material: InstagramCollectionMaterial
}): FieldIssue | null {
  const { answer, material } = input

  if (answer.certainty === null || answer.state === InstagramAnswerState.UNANSWERED) {
    return null
  }

  return checkCertainty({
    field: 'certainty.level',
    level: answer.certainty.level,
    sources: answer.sources,
    material,
  })
}

function listAnswerReferences(answer: InstagramAnswer) {
  return [
    ...listSourceReferences('sources', answer.sources),
    ...answer.patterns.flatMap((pattern, position) =>
      listPostReferences(`patterns[${position}].postCodes`, pattern.postCodes),
    ),
    ...listVisualSourceReferences('visuals', answer.visuals),
  ]
}

function listCountedTexts(answer: InstagramAnswer): WrittenText[] {
  return [
    ...answer.answers.map((item, position) => ({
      field: `answers[${position}].text`,
      value: item.text,
    })),
    { field: 'shortAnswer', value: answer.shortAnswer },
    ...answer.patterns.flatMap((pattern, position) => [
      { field: `patterns[${position}].title`, value: pattern.title },
      { field: `patterns[${position}].detail`, value: pattern.detail },
    ]),
  ]
}

function listAllTexts(answer: InstagramAnswer): WrittenText[] {
  return [
    ...listCountedTexts(answer),
    { field: 'certainty.reason', value: answer.certainty?.reason ?? null },
    ...answer.visuals.flatMap((visual, position) =>
      listVisualTexts(`visuals[${position}]`, visual),
    ),
    ...answer.unanswered.flatMap((item, position) => [
      { field: `unanswered[${position}].item`, value: item.item },
      { field: `unanswered[${position}].reason`, value: item.reason },
    ]),
  ]
}

function listVisualTexts(field: string, visual: InstagramVisual): WrittenText[] {
  const texts = [
    { field: `${field}.title`, value: visual.title },
    { field: `${field}.note`, value: visual.note },
  ]

  if (visual.kind === 'table') {
    return [
      ...texts,
      ...visual.columns.map((column, position) => ({
        field: `${field}.columns[${position}].label`,
        value: column.label,
      })),
      ...visual.rows.flatMap((row, position) =>
        row.cells.map((cell, cellPosition) => ({
          field: `${field}.rows[${position}].cells[${cellPosition}]`,
          value: cell,
        })),
      ),
    ]
  }

  if (visual.kind === 'bars') {
    return [
      ...texts,
      { field: `${field}.sample`, value: visual.sample },
      ...visual.bars.flatMap((bar, position) => [
        { field: `${field}.bars[${position}].label`, value: bar.label },
        { field: `${field}.bars[${position}].display`, value: bar.display },
        { field: `${field}.bars[${position}].note`, value: bar.note },
      ]),
    ]
  }

  if (visual.kind === 'comparison') {
    return [
      ...texts,
      ...visual.sides.flatMap((side, position) => [
        { field: `${field}.sides[${position}].label`, value: side.label },
        ...side.entries.flatMap((entry, entryPosition) => {
          const entryField = `${field}.sides[${position}].entries[${entryPosition}]`

          return [
            { field: `${entryField}.tag`, value: entry.tag },
            { field: `${entryField}.title`, value: entry.title },
            { field: `${entryField}.detail`, value: entry.detail },
          ]
        }),
      ]),
    ]
  }

  if (visual.kind === 'quotes') {
    return [
      ...texts,
      ...visual.quotes.flatMap((quote, position) => [
        { field: `${field}.quotes[${position}].text`, value: quote.text },
        { field: `${field}.quotes[${position}].translation`, value: quote.translation },
        { field: `${field}.quotes[${position}].context`, value: quote.context },
      ]),
    ]
  }

  return texts
}

function hasSources(sources: InstagramSources): boolean {
  return Object.values(sources).some((items) => items.length > 0)
}

function requireWhen(field: string, isMissing: boolean): FieldIssue | null {
  return isMissing ? { field, code: FieldErrorCode.REQUIRED } : null
}

function refuseValue(field: string, value: unknown): FieldIssue | null {
  return value === null ? null : { field, code: CompetitorAnalysisErrorCode.VALUE_NOT_ALLOWED }
}
