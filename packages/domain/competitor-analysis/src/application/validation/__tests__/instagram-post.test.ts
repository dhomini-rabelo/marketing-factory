import { describe, expect, it } from 'vitest'
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import { validateInstagramPost } from '@domain/competitor-analysis/application/validation/instagram-post'
import type { InstagramPost } from '@domain/competitor-analysis/enterprise/entities/instagram-post'
import { FieldErrorCode, FieldsValidationError } from '@domain/projects'

const SPEECH = [{ startSeconds: 0, endSeconds: 2.5, text: 'stop taking notes' }]

function emptyField(post: InstagramPost, field: string): InstagramPost {
  const [group, name] = field.split('.')

  if (group === 'facts') {
    return { ...post, facts: { ...post.facts, [String(name)]: null } }
  }

  if (group === 'claudeReading') {
    return { ...post, claudeReading: { ...post.claudeReading, [String(name)]: null } }
  }

  return { ...post, [field]: null }
}

function listIssues(input: Partial<Parameters<typeof validateInstagramPost>[0]> = {}) {
  const post = input.post ?? makeInstagramPost()

  try {
    validateInstagramPost({
      post,
      delivered: post,
      topics: [makeInstagramPostTopic()],
      isCompetitorAccount: false,
      ...input,
    })
  } catch (error) {
    if (error instanceof FieldsValidationError) {
      return error.fields.map(({ field, code }) => ({ field, code }))
    }

    throw error
  }

  return []
}

describe('validateInstagramPost', () => {
  it('accepts a post with every field measured, empty lists included', () => {
    expect(listIssues()).toEqual([])
  })

  it.each([
    'account',
    'accountType',
    'language',
    'facts.followers',
    'facts.publicPageViews',
    'facts.caption',
    'claudeReading.whyItWorked',
  ])('asks why %s is empty', (field) => {
    const post = emptyField(makeInstagramPost(), field)

    expect(listIssues({ post })).toEqual([
      { field, code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON },
    ])
    expect(listIssues({ post: { ...post, notMeasured: { [field]: 'hidden' } } })).toEqual([])
  })

  it('does not take a blank reason as a reason', () => {
    const post = emptyField(makeInstagramPost(), 'facts.likes')

    expect(listIssues({ post: { ...post, notMeasured: { 'facts.likes': '  ' } } })).toEqual([
      { field: 'facts.likes', code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON },
    ])
  })

  it('refuses a reason delivered for a measured field', () => {
    const post = makeInstagramPost()

    const issues = listIssues({
      post,
      delivered: { ...post, notMeasured: { 'facts.likes': 'hidden' } },
    })

    expect(issues).toEqual([
      { field: 'facts.likes', code: CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD },
    ])
  })

  it('accepts a reason delivered for a field that only the saved post has', () => {
    const post = makeInstagramPost()
    const delivered = {
      ...emptyField(post, 'facts.likes'),
      notMeasured: { 'facts.likes': 'hidden' },
    }

    expect(listIssues({ post, delivered })).toEqual([])
  })

  it('asks why the speech is empty only of a competitor account', () => {
    expect(listIssues({ isCompetitorAccount: true })).toEqual([
      { field: 'facts.speech', code: CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON },
    ])
    expect(listIssues({ isCompetitorAccount: false })).toEqual([])
  })

  it('accepts the speech only of a competitor account', () => {
    const post = makeInstagramPost()
    const spoken = { ...post, facts: { ...post.facts, speech: SPEECH } }

    expect(listIssues({ post: spoken, isCompetitorAccount: true })).toEqual([])
    expect(listIssues({ post: spoken })).toEqual([
      { field: 'facts.speech', code: FieldErrorCode.INVALID_OPTION },
    ])
  })

  it('accepts a post without topic only of a competitor account', () => {
    const post = makeInstagramPost()
    const spoken = { ...post, facts: { ...post.facts, speech: SPEECH } }

    expect(listIssues({ post: spoken, topics: [], isCompetitorAccount: true })).toEqual([])
    expect(listIssues({ topics: [] })).toEqual([{ field: 'topics', code: FieldErrorCode.REQUIRED }])
  })

  it('reports every issue of the post at once', () => {
    const post = emptyField(makeInstagramPost(), 'account')

    expect(listIssues({ post, topics: [] }).map((issue) => issue.field)).toEqual([
      'account',
      'topics',
    ])
  })
})
