import type { InstagramCollectionHttp } from '@infra/http/presenters/instagram-collection-presenter'
import type { InstagramCollectionProgressHttp } from '@infra/http/presenters/instagram-collection-presenter'
import type {
  InstagramLibraryHttp,
  InstagramPostWithCommentsHttp,
} from '@infra/http/presenters/instagram-library-presenter'
import type { InstagramCommentReadingHttp } from '@infra/http/presenters/instagram-comment-reading-presenter'
import type { InstagramCollectedLinksHttp } from '@infra/http/presenters/instagram-links-presenter'
import type { InstagramExternalPageHttp } from '@infra/http/presenters/instagram-external-page-presenter'
import type { InstagramCreatorHttp } from '@infra/http/presenters/instagram-creator-presenter'
import type { InstagramPostHttp } from '@infra/http/presenters/instagram-post-presenter'
import type { InstagramSessionHttp } from '@infra/http/presenters/instagram-session-presenter'
import type { ProjectHttp } from '@infra/http/presenters/project-presenter'
import type { TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'

export const INSTAGRAM_STARTED_AT = '2026-12-26'
export const INSTAGRAM_HASHTAG = 'atadereuniao'

const validProject = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

const competitor = {
  name: 'Otter.ai',
  role: 'main',
  marketFocus: 'Reuniões',
  services: 'Transcrição',
  features: 'Resumo',
  audience: 'Times',
  rationale: 'Aparece nas buscas',
  url: 'https://otter.example',
}

export type InstagramTarget = {
  app: TestApp
  projectId: string
  collectionId: string
}

export function resetInstagramData(app: TestApp) {
  app.database.exec(
    'DELETE FROM instagram_comment_readings; DELETE FROM instagram_external_pages; DELETE FROM instagram_creators; DELETE FROM instagram_post_topics; DELETE FROM instagram_posts; DELETE FROM instagram_links; DELETE FROM instagram_hashtags; DELETE FROM instagram_profiles; DELETE FROM instagram_session_pages; DELETE FROM instagram_sessions; DELETE FROM instagram_collections; DELETE FROM competitors; DELETE FROM competitor_approvals; DELETE FROM documents; DELETE FROM projects',
  )
}

export async function openInstagramTarget(
  app: TestApp,
  openedBy = 'grok-login-reading',
): Promise<InstagramTarget> {
  const project = await sendJson<ProjectHttp>({
    baseUrl: app.baseUrl,
    method: 'POST',
    path: '/projects',
    body: validProject,
  })
  const projectId = project.body.id

  await sendJson({
    baseUrl: app.baseUrl,
    method: 'PUT',
    path: `/projects/${projectId}/competitors`,
    body: { competitors: [competitor] },
  })
  await sendJson({
    baseUrl: app.baseUrl,
    method: 'PUT',
    path: `/projects/${projectId}/competitors-approval`,
    body: { approved: true },
  })
  const collection = await sendJson<InstagramCollectionHttp>({
    baseUrl: app.baseUrl,
    method: 'POST',
    path: `/projects/${projectId}/channels/instagram/collections`,
    body: { startedAt: INSTAGRAM_STARTED_AT, openedBy },
  })

  return { app, projectId, collectionId: collection.body.id }
}

function collectionPath({ projectId, collectionId }: InstagramTarget) {
  return `/projects/${projectId}/channels/instagram/collections/${collectionId}`
}

export function makeSessionBlock(
  session: number,
  overrides: Record<string, unknown> & { records?: object[] } = {},
) {
  const records = overrides.records ?? []

  return {
    collectionStartedAt: INSTAGRAM_STARTED_AT,
    step: 1,
    session,
    readAt: `2026-12-26T1${session}:00:00.000Z`,
    pages: [makePage(1)],
    notMeasured: [],
    notice: null,
    missing: [],
    recordCount: records.length,
    end: true,
    ...overrides,
    records,
  }
}

export function makePage(number: number) {
  return { number, url: `https://www.instagram.com/explore/${number}/`, place: 'instagram' }
}

export function makeHashtagRecord() {
  return {
    type: 'hashtag',
    tag: INSTAGRAM_HASHTAG,
    topic: 'minutes-and-summary',
    language: 'pt',
    status: 'approved',
  }
}

export function makeLinkRecord(code: string, overrides: Record<string, unknown> = {}) {
  return {
    type: 'link',
    origin: 'hashtag',
    source: INSTAGRAM_HASHTAG,
    position: 1,
    format: 'video',
    link: `https://www.instagram.com/reel/${code}/`,
    ...overrides,
  }
}

export function sendSessionBlock<Body = InstagramSessionHttp>(
  target: InstagramTarget,
  block: ReturnType<typeof makeSessionBlock>,
  path = { step: block.step, number: block.session },
) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'PUT',
    path: `${collectionPath(target)}/steps/${path.step}/sessions/${path.number}`,
    body: block,
  })
}

export function readProgress(target: InstagramTarget) {
  return sendJson<InstagramCollectionProgressHttp>({
    baseUrl: target.app.baseUrl,
    method: 'GET',
    path: collectionPath(target),
  })
}

export function readCollectedLinks(target: InstagramTarget) {
  return sendJson<InstagramCollectedLinksHttp>({
    baseUrl: target.app.baseUrl,
    method: 'GET',
    path: `${collectionPath(target)}/links`,
  })
}

export const INSTAGRAM_COMPETITOR_HANDLE = 'otter.ai'

export async function makeCompetitorProfileRecord(target: InstagramTarget) {
  const competitors = await sendJson<{ competitors: { id: string }[] }>({
    baseUrl: target.app.baseUrl,
    method: 'GET',
    path: `/projects/${target.projectId}/competitors`,
  })

  return {
    type: 'profile',
    handle: INSTAGRAM_COMPETITOR_HANDLE,
    competitorId: competitors.body.competitors[0].id,
    confirmationEvidence: 'https://otter.example',
    language: 'en',
  }
}

export function makeFullPost(code: string, overrides: Record<string, unknown> = {}) {
  return {
    link: `https://www.instagram.com/reel/${code}/`,
    readAt: '2026-12-26T16:10:00.000Z',
    account: 'alex_prompter',
    accountType: 'creator',
    language: 'en',
    publishedAt: '2026-11-24T00:00:00.000Z',
    publishedAtSource: 'link-code',
    format: 'video',
    topics: [makePostTopic()],
    facts: {
      followers: 1200,
      publicPageViews: 954000,
      likes: 54300,
      comments: 8115,
      durationSeconds: 42.1,
      firstSentence: 'Stop taking notes',
      caption: 'Meeting notes without typing',
      captionHashtags: ['meetingnotes'],
      mentionedBrands: [],
      screenText: 'AI notes',
      whatHappens: 'Shows the tool',
      ending: 'Asks to follow',
      speechLanguage: 'en',
      speech: [],
      asksForWordComment: false,
    },
    claudeReading: {
      openingType: 'pergunta',
      opening: 'Stop taking notes',
      structure: 'problem and demo',
      whyItWorked: 'clear promise',
      comparedWith: 'other videos of the account',
      tone: 'didactic',
      usesHumor: false,
      videoKind: 'demo',
      productMoment: 'before-end',
      whoAppears: 'one-person',
      speechOrText: 'speech-and-text',
      endingType: 'free-trial',
      narrowSubjects: ['ata em português no celular'],
    },
    notMeasured: {},
    ...overrides,
  }
}

export function makePostTopic(overrides: Record<string, unknown> = {}) {
  return {
    topic: 'ai-meeting-notes',
    confirmed: true,
    reason: 'position 3 in the grid',
    origin: 'hashtag',
    source: 'meetingnotes',
    ...overrides,
  }
}

export function sendCreator<Body = InstagramCreatorHttp>(
  target: InstagramTarget,
  handle: string,
  creator: object,
) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'PUT',
    path: `${collectionPath(target)}/creators/${encodeURIComponent(handle)}`,
    body: creator,
  })
}

export function sendExternalPage<Body = InstagramExternalPageHttp>(
  target: InstagramTarget,
  page: object,
) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'PUT',
    path: `${collectionPath(target)}/external-pages`,
    body: page,
  })
}

export function readExternalPages<Body>(target: InstagramTarget) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'GET',
    path: `${collectionPath(target)}/external-pages`,
  })
}

export function sendPost<Body = InstagramPostHttp>(
  target: InstagramTarget,
  code: string,
  post: object,
) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'PUT',
    path: `${collectionPath(target)}/posts/${code}`,
    body: post,
  })
}

export function readLibrary(target: InstagramTarget) {
  return sendJson<InstagramLibraryHttp>({
    baseUrl: target.app.baseUrl,
    method: 'GET',
    path: `${collectionPath(target)}/library`,
  })
}

export function readPost<Body = InstagramPostWithCommentsHttp>(target: InstagramTarget, code: string) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'GET',
    path: `${collectionPath(target)}/posts/${code}`,
  })
}

export function sendComments<Body = InstagramCommentReadingHttp>(
  target: InstagramTarget,
  code: string,
  comments: object,
) {
  return sendJson<Body>({
    baseUrl: target.app.baseUrl,
    method: 'PUT',
    path: `${collectionPath(target)}/posts/${code}/comments`,
    body: comments,
  })
}
