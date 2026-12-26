import { createID } from '@domain/base'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeProject } from '@domain/competitor-analysis/application/__tests__/factories/project'
import {
  makeXMention,
  makeXMetrics,
  makeXPost,
  makeXRepresentative,
  makeXRepresentativePost,
} from '@domain/competitor-analysis/application/__tests__/factories/x-competitor'
import {
  makeXCategoryDocument,
  makeXCompetitorData,
  makeXCompetitorDocument,
  makeXCreatorsDocument,
  makeXRound,
  makeXRoundDocument,
  makeXSignal,
  makeXSynthesisDocument,
} from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { InMemoryProjectRepository } from '@domain/competitor-analysis/application/__tests__/repositories/project'
import { InMemoryXRoundRepository } from '@domain/competitor-analysis/application/__tests__/repositories/x-round'
import { SaveXSynthesisUseCase } from '@domain/competitor-analysis/application/use-cases/x/save-x-synthesis/save-x-synthesis'
import type { XSynthesisInput } from '@domain/competitor-analysis/application/validation/x-synthesis/x-synthesis-input'
import {
  XOpening,
  XPostFormat,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'
import {
  XContentLanguage,
  XCreator,
  XCreatorType,
  XCreatorVideo,
  XDisclosure,
  XEvidenceKind,
  XGapStrength,
  XRoundDocumentKind,
  XSignalDocumentSource,
  XVideoApproach,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

let projectRepository: InMemoryProjectRepository
let xRoundRepository: InMemoryXRoundRepository
let sut: SaveXSynthesisUseCase
const project = makeProject()
const round = makeXRound({
  projectId: project.id,
  expectedCompetitors: [
    { name: 'Acme', normalizedName: 'acme' },
    { name: 'Other', normalizedName: 'other' },
  ],
})

const video: XCreatorVideo = {
  url: 'https://x.com/bia/status/300',
  publishedAt: '2026-11-01',
  text: 'My meeting setup',
  textPt: null,
  textTruncated: false,
  metrics: makeXMetrics(),
  metricsApproximate: false,
  opened: false,
  repliesRead: 0,
  durationSeconds: 30,
  tools: ['Acme'],
  approach: XVideoApproach.TUTORIAL,
  disclosure: XDisclosure.NOT_DECLARED,
  disclosureEvidence: null,
  hasAffiliateLink: null,
  video: null,
}

const creator: XCreator = {
  handle: 'bia',
  profileUrl: 'https://x.com/bia',
  name: 'Bia',
  bio: null,
  followers: 500,
  followersApproximate: false,
  language: XContentLanguage.PT,
  type: XCreatorType.REVIEWER,
  typeReason: 'Uses the product',
  angle: null,
  fitForUs: null,
  videos: [video],
}

beforeEach(() => {
  projectRepository = new InMemoryProjectRepository()
  xRoundRepository = new InMemoryXRoundRepository()
  projectRepository.items.push(project)
  xRoundRepository.rounds.push(round)
  xRoundRepository.competitors.push(
    makeXCompetitorData({
      roundId: round.id,
      name: 'Acme',
      data: makeXCompetitorDocument({
        posts: [makeXPost()],
        mentions: [makeXMention()],
        signals: [makeXSignal({ id: 's1' })],
        representatives: [
          makeXRepresentative({
            posts: [makeXRepresentativePost({ url: 'https://x.com/ana/status/150' })],
          }),
        ],
      }),
    }),
  )
  xRoundRepository.documents.push(
    makeXRoundDocument({
      kind: XRoundDocumentKind.CREATORS,
      roundId: round.id,
      data: makeXCreatorsDocument({
        creators: [creator],
        signals: [makeXSignal({ id: 'c1' })],
      }),
    }),
    makeXRoundDocument({
      kind: XRoundDocumentKind.CATEGORY,
      roundId: round.id,
      data: makeXCategoryDocument({
        signals: [makeXSignal({ id: 'k1' })],
        requests: [
          {
            url: 'https://x.com/i/status/400',
            publishedAt: '2026-12-02',
            text: 'Any tool for meeting notes?',
            textPt: null,
            language: 'en',
            need: 'notes',
            metrics: makeXMetrics(),
            metricsApproximate: false,
          },
        ],
      }),
    }),
  )
  sut = new SaveXSynthesisUseCase({ project: projectRepository, xRound: xRoundRepository })
})

function makeSynthesis(overrides: Partial<XSynthesisInput> = {}): XSynthesisInput {
  return { ...makeXSynthesisDocument(), ...overrides }
}

function makeConclusion(evidence: XSynthesisInput['conclusions'][number]['evidence']) {
  return { title: 'Title', support: '2 posts', forUs: 'Do it', limit: 'Small', evidence }
}

function makeFullSynthesis(): XSynthesisInput {
  const evidence = [{ kind: XEvidenceKind.POST, url: 'https://twitter.com/ana/status/150' }]

  return makeSynthesis({
    promiseGap: 'Nobody promises privacy',
    conclusions: [
      makeConclusion([
        { kind: XEvidenceKind.POST, url: 'https://x.com/acme/status/100' },
        { kind: XEvidenceKind.VIDEO, url: 'https://x.com/bia/status/300' },
        { kind: XEvidenceKind.MENTION, url: 'https://x.com/someone/status/200' },
        {
          kind: XEvidenceKind.SIGNAL,
          source: XSignalDocumentSource.COMPETITOR,
          competitor: ' acme ',
          id: ' s1 ',
        },
        { kind: XEvidenceKind.SIGNAL, source: XSignalDocumentSource.CREATORS, id: 'c1' },
        { kind: XEvidenceKind.INDICATOR, key: 'competitor/Acme/followers' },
      ]),
    ],
    gaps: [
      {
        title: 'Gap',
        why: 'Why',
        strength: XGapStrength.MEDIUM,
        evidence: [
          {
            kind: XEvidenceKind.SIGNAL,
            source: XSignalDocumentSource.CATEGORY,
            competitor: null,
            id: 'k1',
          },
        ],
      },
    ],
    agenda: [
      {
        title: 'Post',
        format: XPostFormat.VIDEO,
        durationSeconds: 30,
        opening: XOpening.OTHER,
        successSignal: 'Bookmarks',
        evidence,
      },
    ],
    scripts: [
      {
        agendaIndex: 0,
        scenes: [0, 5, 10].map((startSecond) => ({
          startSecond,
          endSecond: startSecond + 5,
          image: 'Screen',
          line: 'Line',
        })),
        measure: 'Views',
        toCheck: ['Export to CRM'],
      },
    ],
    avoid: [{ title: 'Avoid', reason: 'Reason', evidence }],
    creatorsToContact: [{ handle: '@Bia', reason: 'Fit', approach: 'DM', caution: null }],
    conversations: [
      {
        url: 'https://x.com/someone/status/400',
        reason: 'Asking',
        draftReply: 'Try Cally',
        caution: null,
      },
    ],
  })
}

function save(data: XSynthesisInput, roundId = round.id.toValue()) {
  return sut.execute({ projectId: project.id.toValue(), roundId, data })
}

async function listIssues(overrides: Partial<XSynthesisInput>) {
  const error = await save(makeSynthesis(overrides)).then(
    () => null,
    (rejection) => rejection,
  )

  expect(error).not.toBeNull()
  expect(xRoundRepository.documents).toHaveLength(2)

  return (error.fields as { field: string; code: string }[]).map(
    (issue) => `${issue.field}:${issue.code}`,
  )
}

describe('SaveXSynthesisUseCase', () => {
  it('saves a synthesis whose proofs all exist, converting third party links', async () => {
    const { synthesis, wasCreated } = await save(makeFullSynthesis())

    expect(wasCreated).toBe(true)
    expect(xRoundRepository.documents).toHaveLength(3)
    expect(synthesis.conclusions[0].evidence).toEqual([
      { kind: 'post', url: 'https://x.com/acme/status/100' },
      { kind: 'video', url: 'https://x.com/bia/status/300' },
      { kind: 'mention', url: 'https://x.com/i/status/200' },
      { kind: 'signal', source: 'competitor', competitor: 'Acme', id: 's1' },
      { kind: 'signal', source: 'creators', competitor: null, id: 'c1' },
      { kind: 'indicator', key: 'competitor/Acme/followers' },
    ])
    expect(synthesis.conversations[0].url).toBe('https://x.com/i/status/400')
    expect(synthesis.agenda[0].evidence[0]).toEqual({
      kind: 'post',
      url: 'https://twitter.com/ana/status/150',
    })
  })

  it('replaces the saved synthesis', async () => {
    await save(makeFullSynthesis())

    const { wasCreated } = await save(makeSynthesis())

    expect(wasCreated).toBe(false)
    expect(xRoundRepository.documents).toHaveLength(3)
  })

  it('accepts a proof on a key that only the previous round has', async () => {
    const previousRound = makeXRound({
      projectId: project.id,
      startedAt: '2026-11-01T09:00:00-03:00',
      expectedCompetitors: round.props.expectedCompetitors,
    })
    xRoundRepository.rounds.push(previousRound)
    xRoundRepository.competitors.push(
      makeXCompetitorData({
        roundId: previousRound.id,
        name: 'Acme',
        data: makeXCompetitorDocument({ posts: [makeXPost({ format: XPostFormat.POLL })] }),
      }),
    )

    const { wasCreated } = await save(
      makeSynthesis({
        conclusions: [
          makeConclusion([
            { kind: XEvidenceKind.INDICATOR, key: 'competitor/Acme/group/format/poll/posts' },
          ]),
        ],
      }),
    )

    expect(wasCreated).toBe(true)
  })

  it('refuses proofs that do not exist in the round', async () => {
    const issues = await listIssues({
      conclusions: [
        makeConclusion([
          { kind: XEvidenceKind.POST, url: 'https://x.com/acme/status/300' },
          { kind: XEvidenceKind.VIDEO, url: 'https://x.com/acme/status/100' },
          { kind: XEvidenceKind.MENTION, url: 'https://x.com/i/status/400' },
          {
            kind: XEvidenceKind.SIGNAL,
            source: XSignalDocumentSource.COMPETITOR,
            competitor: 'Other',
            id: 's1',
          },
          { kind: XEvidenceKind.SIGNAL, source: XSignalDocumentSource.CATEGORY, id: 'c1' },
          { kind: XEvidenceKind.INDICATOR, key: 'competitor/Other/followers' },
        ]),
        makeConclusion([{ kind: XEvidenceKind.INDICATOR, key: 'competitor/Acme/medianViews/x' }]),
      ],
    })

    expect(issues).toEqual([
      'conclusions[0].evidence[0].url:UNKNOWN_REFERENCE',
      'conclusions[0].evidence[1].url:UNKNOWN_REFERENCE',
      'conclusions[0].evidence[2].url:UNKNOWN_REFERENCE',
      'conclusions[0].evidence[3].competitor:UNKNOWN_REFERENCE',
      'conclusions[0].evidence[4].id:UNKNOWN_REFERENCE',
      'conclusions[0].evidence[5].key:UNKNOWN_REFERENCE',
      'conclusions[1].evidence[0].key:UNKNOWN_REFERENCE',
    ])
  })

  it('refuses an indicator proof whose value was not calculated', async () => {
    const issues = await listIssues({
      conclusions: [
        makeConclusion([{ kind: XEvidenceKind.INDICATOR, key: 'baseline/medianViews/low' }]),
      ],
    })

    expect(issues).toEqual(['conclusions[0].evidence[0].key:UNKNOWN_REFERENCE'])
  })

  it('refuses incomplete or malformed proofs', async () => {
    const issues = await listIssues({
      conclusions: [
        makeConclusion([]),
        makeConclusion([
          { kind: 'tweet' },
          { kind: XEvidenceKind.POST },
          { kind: XEvidenceKind.POST, url: 'https://x.com/acme' },
          { kind: XEvidenceKind.SIGNAL },
          { kind: XEvidenceKind.SIGNAL, source: XSignalDocumentSource.COMPETITOR, id: 's1' },
          { kind: XEvidenceKind.SIGNAL, source: 'creators', competitor: 'Acme', id: 'c1' },
          { kind: XEvidenceKind.INDICATOR },
        ]),
      ],
    })

    expect(issues).toEqual([
      'conclusions[0].evidence:REQUIRED',
      'conclusions[1].evidence:TOO_MANY_ITEMS',
      'conclusions[1].evidence[0].kind:INVALID_OPTION',
      'conclusions[1].evidence[1].url:REQUIRED',
      'conclusions[1].evidence[2].url:INVALID_POST_URL',
      'conclusions[1].evidence[3].source:REQUIRED',
      'conclusions[1].evidence[3].id:REQUIRED',
      'conclusions[1].evidence[4].competitor:REQUIRED',
      'conclusions[1].evidence[5].competitor:INVALID_OPTION',
      'conclusions[1].evidence[6].key:REQUIRED',
    ])
  })

  it('refuses unknown handles, conversations and agenda positions', async () => {
    const issues = await listIssues({
      scripts: [{ agendaIndex: 0, scenes: [], measure: 'Views', toCheck: [] }],
      creatorsToContact: [
        { handle: 'nobody', reason: 'Fit', approach: 'DM', caution: null },
        { handle: '@Nobody', reason: 'Fit', approach: 'DM', caution: null },
      ],
      conversations: [
        {
          url: 'https://x.com/acme/status/100',
          reason: 'Asking',
          draftReply: 'a'.repeat(281),
          caution: null,
        },
      ],
    })

    expect(issues).toEqual([
      'scripts[0].agendaIndex:UNKNOWN_REFERENCE',
      'scripts[0].scenes:REQUIRED',
      'creatorsToContact[1].handle:DUPLICATED_NAME',
      'creatorsToContact[0].handle:UNKNOWN_REFERENCE',
      'creatorsToContact[1].handle:UNKNOWN_REFERENCE',
      'conversations[0].url:UNKNOWN_REFERENCE',
      'conversations[0].draftReply:TOO_LONG',
    ])
  })

  it('refuses values outside the limits', async () => {
    const issues = await listIssues({
      writtenAt: 'yesterday',
      promiseGap: 'a'.repeat(401),
      gaps: Array.from({ length: 7 }, () => ({
        title: 'a'.repeat(161),
        why: 'Why',
        strength: 'huge',
        evidence: [{ kind: XEvidenceKind.POST, url: 'https://x.com/acme/status/100' }],
      })),
    })

    expect(issues.slice(0, 5)).toEqual([
      'writtenAt:INVALID_DATE',
      'promiseGap:TOO_LONG',
      'gaps:TOO_MANY_ITEMS',
      'gaps[0].title:TOO_LONG',
      'gaps[0].strength:INVALID_OPTION',
    ])
  })

  it('refuses a round that is not in the project', async () => {
    await expect(save(makeSynthesis(), createID().toValue())).rejects.toMatchObject({
      response: { code: 'X_ROUND_NOT_FOUND' },
    })
  })
})
