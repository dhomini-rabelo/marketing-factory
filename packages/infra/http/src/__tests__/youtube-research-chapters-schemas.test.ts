import { describe, expect, it } from 'vitest'
import type { StudyEvidence, YoutubeResearchChapters } from '@domain/competitor-analysis'
import {
  makeFinding,
  makeStudyEvidence,
  makeYoutubeResearchChapters,
} from '@domain/competitor-analysis/application/__tests__/factories/youtube-research-chapters'
import { youtubeResearchChaptersSchema } from '@infra/http/routes/youtube-research/youtube-research-chapters-schemas'

type Change = (chapters: YoutubeResearchChapters) => unknown

function readIssuePaths(change: Change = () => undefined) {
  const chapters = structuredClone(makeYoutubeResearchChapters())
  change(chapters)
  const result = youtubeResearchChaptersSchema.safeParse(chapters)

  return result.success ? [] : result.error.issues.map((issue) => issue.path.join('.'))
}

function withEvidence(overrides: Partial<StudyEvidence>): Change {
  return (chapters) => (chapters.channel.influence = [makeFinding({ evidences: [makeStudyEvidence(overrides)] })])
}

const EVIDENCE = 'channel.influence.0.evidences.0'

const sampleCount: Partial<StudyEvidence> = { kind: 'sample_count', url: null, method: '12 de 40 vídeos' }

describe('youtubeResearchChaptersSchema', () => {
  it('accepts the six chapters and gives them back unchanged', () => {
    const chapters = makeYoutubeResearchChapters()

    expect(youtubeResearchChaptersSchema.parse(chapters)).toEqual(chapters)
  })

  it.each<[string, Partial<StudyEvidence>]>([
    ['a sample count with method and without url', sampleCount],
    ['a literal text in English with its translation', { isLiteral: true, language: 'en', translation: 'Frase' }],
    ['a literal text in Portuguese without translation', { isLiteral: true, language: 'pt' }],
    ['a paraphrase in English without translation', { isLiteral: false, language: 'en' }],
    ['a comment without profile handles', { kind: 'comment' }],
    ['a page text with an at sign', { text: 'contato@empresa.com' }],
    ['a date with year only', { publishedAt: '2025' }],
    ['a date with year and month', { publishedAt: '2025-03' }],
    ['a date with day', { publishedAt: '2025-03-09' }],
  ])('accepts %s', (_description, overrides) => {
    expect(readIssuePaths(withEvidence(overrides))).toEqual([])
  })

  it.each<[string, Partial<StudyEvidence>, string]>([
    ['a sample count with url', { ...sampleCount, url: 'https://example.test' }, 'url'],
    ['a sample count without method', { ...sampleCount, method: null }, 'method'],
    ['a page without url', { url: null }, 'url'],
    ['a literal text in English without translation', { isLiteral: true, language: 'en' }, 'translation'],
    ['a comment with a handle in the text', { kind: 'comment', text: 'oi @alguem' }, 'text'],
    ['a comment with a handle in the translation', { kind: 'comment', translation: 'oi @alguem' }, 'translation'],
    ['a date in another format', { publishedAt: '~2025' }, 'publishedAt'],
  ])('refuses %s', (_description, overrides, field) => {
    expect(readIssuePaths(withEvidence(overrides))).toEqual([`${EVIDENCE}.${field}`])
  })

  it('applies the evidence rules to the evidences of a conclusion', () => {
    const paths = readIssuePaths((chapters) => (chapters.summary.conclusions[0].evidences[0].url = null))

    expect(paths).toEqual(['summary.conclusions.0.evidences.0.url'])
  })

  it.each<[string, Change, string]>([
    ['a finding', (chapters) => (chapters.channel.influence[0].evidences = []), 'channel.influence.0.evidences'],
    ['a conclusion', (chapters) => (chapters.summary.conclusions[0].evidences = []), 'summary.conclusions.0.evidences'],
    ['a theme', (chapters) => (chapters.content.themes![0].evidences = []), 'content.themes.0.evidences'],
    ['the proof of a space', (chapters) => (chapters.opportunities.spaces[0].proof.evidences = []), 'opportunities.spaces.0.proof.evidences'],
  ])('refuses %s without evidence', (_description, change, path) => {
    expect(readIssuePaths(change)).toEqual([path])
  })

  it('accepts a claim and a counterproof without evidence', () => {
    const paths = readIssuePaths((chapters) => (chapters.opportunities.spaces[0].counterproof.evidences = []))

    expect(paths).toEqual([])
  })

  it.each<[string, Change, string]>([
    ['the market chapter', (chapters) => Object.assign(chapters, { market: {} }), ''],
    ['the customers chapter', (chapters) => Object.assign(chapters, { customers: {} }), ''],
    ['the competitor profiles', (chapters) => Object.assign(chapters.competitors, { profiles: [] }), 'competitors'],
    ['the totals of pages and searches', (chapters) => Object.assign(chapters.summary.reading, { pagesOpened: 1 }), 'summary.reading'],
  ])('refuses %s, which moved to the market research', (_description, change, path) => {
    expect(readIssuePaths(change)).toEqual([path])
  })

  it('accepts a conclusion evidence that points to the topics', () => {
    const paths = readIssuePaths((chapters) => (chapters.summary.conclusions[0].evidences[0].chapterId = 'topics'))

    expect(paths).toEqual([])
  })

  it('accepts the content chapter without themes', () => {
    const paths = readIssuePaths((chapters) => delete chapters.content.themes)

    expect(paths).toEqual([])
  })

  it('refuses a conclusion evidence that points to a market chapter', () => {
    const paths = readIssuePaths((chapters) =>
      Object.assign(chapters.summary.conclusions[0].evidences[0], { chapterId: 'market' }),
    )

    expect(paths).toEqual(['summary.conclusions.0.evidences.0.chapterId'])
  })

  it('refuses a repeated id in a list', () => {
    const paths = readIssuePaths((chapters) => (chapters.channel.influence = [makeFinding(), makeFinding()]))

    expect(paths).toEqual(['channel.influence.1.id'])
  })

  it('accepts the same id in two lists', () => {
    const paths = readIssuePaths((chapters) => (chapters.content.construction = [makeFinding({ id: chapters.channel.influence[0].id })]))

    expect(paths).toEqual([])
  })

  it('accepts a conclusion about both markets', () => {
    const paths = readIssuePaths((chapters) => (chapters.summary.conclusions[0].markets = ['home', 'abroad']))

    expect(paths).toEqual([])
  })

  it.each<[string, ('home' | 'abroad')[]]>([
    ['no market', []],
    ['a repeated market', ['home', 'home']],
  ])('refuses a conclusion with %s', (_description, markets) => {
    const paths = readIssuePaths((chapters) => (chapters.summary.conclusions[0].markets = markets))

    expect(paths).toEqual(['summary.conclusions.0.markets'])
  })

  it.each<[string, Change]>([
    ['the chapter envelope', (chapters) => Object.assign(chapters.channel, { author: 'someone' })],
    ['an evidence', (chapters) => Object.assign(chapters.channel.influence[0].evidences[0], { author: 'someone' })],
    ['a conclusion evidence', (chapters) => Object.assign(chapters.summary.conclusions[0].evidences[0], { author: 'someone' })],
    ['a finding of the own channel', (chapters) => Object.assign(chapters.competitors.ownChannelUse[0], { author: 'someone' })],
  ])('refuses an unknown field in %s', (_description, change) => {
    expect(readIssuePaths(change)).toHaveLength(1)
  })
})
