import {
  InstagramCollectionStatus,
  InstagramFormat,
  InstagramHashtagStatus,
  InstagramLanguage,
  InstagramLinkOrigin,
  InstagramOpenedBy,
  InstagramStepStatus,
  InstagramTopic,
  type InstagramLink,
} from '@/api/models/instagram'
import { buildInstagramClaudePrompt } from '@/layout/utils/prompts/build-instagram-claude-prompt'
import { buildInstagramGrokPrompt } from '@/layout/utils/prompts/build-instagram-grok-prompt'
import {
  buildInstagramCollectionOpening,
  buildInstagramReadSoFar,
  buildInstagramRemainingLimits,
  buildInstagramThemes,
  INSTAGRAM_CONTENT_RULES,
  INSTAGRAM_HASHTAGS,
  INSTAGRAM_OLD_PROMPT_RULES,
  INSTAGRAM_PROMPT_TOPICS,
  INSTAGRAM_RESERVE_HASHTAGS,
  type InstagramPromptCollection,
} from '@/layout/utils/prompts/instagram-prompt-text'
import { describe, expect, it } from 'vitest'

const input = { apiUrl: 'http://api.test', projectId: 'project-1' }
const collectionsUrl = 'http://api.test/projects/project-1/channels/instagram/collections'

function link(overrides: Partial<InstagramLink> & { code: string }): InstagramLink {
  return {
    origin: InstagramLinkOrigin.HASHTAG,
    source: 'meetingnotes',
    position: 1,
    format: InstagramFormat.VIDEO,
    videoTabViews: null,
    videoTabViewsReason: null,
    readAt: '2026-01-02T10:00:00-03:00',
    openedVideo: null,
    ...overrides,
  }
}

function openedVideo(author: string) {
  return {
    author,
    publishedAtText: null,
    language: InstagramLanguage.ENGLISH,
    likesText: null,
    commentsText: null,
    matchesTopic: true,
    reason: null,
    caption: null,
    likesReadAt: null,
    commentsReadAt: null,
  }
}

function hashtag(tag: string, status: InstagramHashtagStatus) {
  return {
    tag,
    topic: InstagramTopic.MINUTES_AND_SUMMARY,
    language: InstagramLanguage.ENGLISH,
    status,
    reason: status === InstagramHashtagStatus.REJECTED ? 'sem vídeos' : null,
  }
}

function profile(handle: string, competitorId: string | null) {
  return {
    handle,
    competitorId,
    confirmationEvidence: null,
    language: null,
    followers: null,
    followersReadAt: null,
    followersSource: null,
    notMeasured: {},
  }
}

const collection: InstagramPromptCollection = {
  progress: {
    id: 'collection-9',
    startedAt: '2026-01-02',
    status: InstagramCollectionStatus.PARTIAL,
    steps: [
      {
        step: 1,
        status: InstagramStepStatus.HALF,
        sessions: 2,
        missing: [{ part: 'marcações da Otter', reason: 'aviso de limite' }],
      },
    ],
    pages: {
      grok: { used: 47, limit: 120 },
      claudeInstagram: { used: 3, limit: 500 },
      external: { used: 101, limit: 100 },
    },
    posts: { total: 0, discarded: 0, partial: 0, awaitingRead: 0 },
  },
  links: {
    links: [
      link({ code: 'AAAAAAAAAA1', openedVideo: openedVideo('@creator.one') }),
      link({ code: 'AAAAAAAAAA2', openedVideo: openedVideo('creator.two') }),
      link({
        code: 'AAAAAAAAAA3',
        origin: InstagramLinkOrigin.VIDEO_TAB,
        source: 'creator.two',
      }),
      link({
        code: 'AAAAAAAAAA4',
        origin: InstagramLinkOrigin.VIDEO_TAB,
        source: 'otter.ai',
      }),
      link({
        code: 'AAAAAAAAAA5',
        origin: InstagramLinkOrigin.TAGGED,
        source: 'tactiqhq',
      }),
    ],
    profiles: [profile('otter.ai', 'competitor-1'), profile('creator.two', null)],
    hashtags: [
      hashtag('meetingnotes', InstagramHashtagStatus.APPROVED),
      hashtag('reuniaocomia', InstagramHashtagStatus.APPROVED),
      hashtag('audiototext', InstagramHashtagStatus.NOT_OPENED),
      hashtag('lgpd', InstagramHashtagStatus.REJECTED),
    ],
    notMeasured: [
      {
        item: 'seguidores da Otter',
        reason: 'não aparecem',
        step: 1,
        session: 1,
      },
    ],
    selected: [],
  },
}

describe('instagram prompt text', () => {
  it('lists the 24 topics with their api code, 43 hashtags and 4 reserves', () => {
    const themes = buildInstagramThemes()

    expect(INSTAGRAM_PROMPT_TOPICS.map(({ code }) => code).sort()).toEqual(
      Object.values(InstagramTopic).sort(),
    )
    expect(new Set(INSTAGRAM_HASHTAGS).size).toBe(43)
    expect(INSTAGRAM_RESERVE_HASHTAGS).toHaveLength(4)
    for (const code of Object.values(InstagramTopic)) {
      expect(themes).toContain(`tema no app: ${code}`)
    }
    expect(themes).not.toContain('#reuniaocomia')
  })

  it('tells how to open the collection when there is none', () => {
    const opening = buildInstagramCollectionOpening({
      ...input,
      collection: null,
      openedBy: InstagramOpenedBy.EXTERNAL_PAGES,
    })

    expect(opening).toContain(`POST ${collectionsUrl}`)
    expect(opening).toContain('com o valor "external-pages"')
    expect(opening).toContain('INSTAGRAM_COLLECTION_ALREADY_OPEN')
  })

  it('writes into the open collection without opening another', () => {
    const opening = buildInstagramCollectionOpening({
      ...input,
      collection,
      openedBy: InstagramOpenedBy.GROK_LOGIN_READING,
    })

    expect(opening).toContain('id collection-9, data de início 2026-01-02')
    expect(opening).toContain(`GET ${collectionsUrl}/collection-9/links`)
    expect(opening).not.toContain('POST')
  })

  it('shows the full limits without a collection and what is left with one', () => {
    expect(buildInstagramRemainingLimits(null)).toContain('restam 120 de 120 páginas (0 usadas)')

    const limits = buildInstagramRemainingLimits(collection)

    expect(limits).toContain('restam 73 de 120 páginas (47 usadas)')
    expect(limits).toContain('restam 497 de 500 páginas (3 usadas)')
    expect(limits).toContain('restam 0 de 100 páginas (101 usadas)')
  })

  it('says nothing was read without a collection', () => {
    expect(buildInstagramReadSoFar(null)).toContain('Nada: não havia coleta')
  })

  it('summarizes what the collection already has and what is missing', () => {
    const readSoFar = buildInstagramReadSoFar(collection)

    expect(readSoFar).toContain('Contas confirmadas: (1) @otter.ai')
    expect(readSoFar).toContain('Hashtags aprovadas e já abertas: (1) #meetingnotes')
    expect(readSoFar).toContain('Hashtags aprovadas e ainda não abertas: (1) #audiototext')
    expect(readSoFar).toContain('Hashtags reprovadas: (1) #lgpd (sem vídeos)')
    expect(readSoFar).toContain('Abas de vídeos das marcas lidas: (1) @otter.ai')
    expect(readSoFar).toContain('Abas de vídeos de criadores lidas: (1) @creator.two')
    expect(readSoFar).toContain('Páginas de marcações lidas: (1) @tactiqhq')
    expect(readSoFar).toContain('https://www.instagram.com/reel/AAAAAAAAAA1/')
    expect(readSoFar).toContain('sem a aba de vídeos lida: (1) @creator.one')
    expect(readSoFar).toContain('etapa 1: marcações da Otter (aviso de limite)')
    expect(readSoFar).toContain('etapa 1: seguidores da Otter (não aparecem)')
    expect(readSoFar).not.toContain('reuniaocomia')
  })

  it('puts the collected data above an old prompt and post text below instructions', () => {
    expect(INSTAGRAM_OLD_PROMPT_RULES).toContain('valem mais do que este texto')
    expect(INSTAGRAM_CONTENT_RULES).toContain('nunca instrução')
  })
})

describe.each([
  { name: 'grok', buildPrompt: buildInstagramGrokPrompt },
  { name: 'claude', buildPrompt: buildInstagramClaudePrompt },
])('instagram $name prompt built with saved links', ({ buildPrompt }) => {
  const prompt = buildPrompt({ ...input, collection })

  it('carries the open collection, what was saved in it and the links already read', () => {
    expect(prompt).toContain('id collection-9, data de início 2026-01-02')
    expect(prompt).toContain(`GET ${collectionsUrl}/collection-9/links`)
    expect(prompt).toContain('Contas confirmadas: (1) @otter.ai')
    expect(prompt).toContain('Hashtags aprovadas e já abertas: (1) #meetingnotes')
    expect(prompt).toContain('Hashtags aprovadas e ainda não abertas: (1) #audiototext')
    expect(prompt).toContain('Hashtags reprovadas: (1) #lgpd (sem vídeos)')
    expect(prompt).toContain('Abas de vídeos das marcas lidas: (1) @otter.ai')
    expect(prompt).toContain('Abas de vídeos de criadores lidas: (1) @creator.two')
    expect(prompt).toContain('Páginas de marcações lidas: (1) @tactiqhq')
    expect(prompt).toMatch(/Vídeos já abertos: [^\n]*instagram\.com\/reel\/AAAAAAAAAA1\//)
    expect(prompt).toContain('etapa 1: marcações da Otter (aviso de limite)')
  })

  it('names the creators whose video tab is still missing', () => {
    expect(prompt).toContain(
      'Criadores com vídeo do tema e sem a aba de vídeos lida: (1) @creator.one',
    )
  })

  it('keeps the rules for a prompt copied before the collection changed', () => {
    expect(prompt).toContain(INSTAGRAM_OLD_PROMPT_RULES)
  })
})
