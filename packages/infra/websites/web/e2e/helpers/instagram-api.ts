import { expect, type APIRequestContext, type APIResponse } from '@playwright/test'
import {
  API_URL,
  approveCompetitorsViaApi,
  createProjectViaApi,
  saveCompetitorsViaApi,
} from '@e2e/helpers/project-api'
import { INSTAGRAM_DEMO_BRAND, saveInstagramDemo } from '../../../../http/scripts/seed-demo-instagram'

const HTTP_OK = 200
const HTTP_CREATED = 201
const SETTLED_ANSWER = {
  state: 'unanswered',
  answers: [],
  shortAnswer: null,
  certainty: null,
  sources: { posts: [], facts: [], creators: [], profiles: [], comments: [] },
  counts: [],
  patterns: [],
  visuals: [],
  unanswered: [{ item: 'Pergunta do exemplo', reason: 'Nenhuma página lida informa', step: null }],
}

export type CollectionInput = {
  startedAt: string
  startNew?: boolean
}

export type SessionInput = {
  step: 1 | 2
  number: number
  readAt: string
  records: object[]
  missing?: { part: string; reason: string }[]
}

export type PostInput = {
  code: string
  account: string
  accountType: 'brand' | 'creator'
  language: 'pt' | 'en'
  publishedAt: string
  topic: string
  likes: number
  firstSentence: string
  speech?: string
  unconfirmedReason?: string
}

export function instagramCollectionsUrl(projectId: string): string {
  return `${API_URL}/projects/${projectId}/channels/instagram/collections`
}

export function reelUrl(code: string): string {
  return `https://www.instagram.com/reel/${code}/`
}

export async function createInstagramDemoProjectViaApi(request: APIRequestContext): Promise<{ id: string }> {
  const project = await createProjectViaApi(request)
  await saveCompetitorsViaApi(request, project.id, [{ name: INSTAGRAM_DEMO_BRAND, role: 'main' }])
  await approveCompetitorsViaApi(request, project.id)
  await saveInstagramDemo(API_URL, project.id)
  return project
}

export async function findCompetitorIdViaApi(
  request: APIRequestContext,
  projectId: string,
  name: string,
): Promise<string> {
  const response = await request.get(`${API_URL}/projects/${projectId}/competitors`)
  expect(response.status()).toBe(HTTP_OK)
  const { competitors } = (await response.json()) as { competitors: { id: string; name: string }[] }
  return competitors.find((competitor) => competitor.name === name)!.id
}

export async function openInstagramCollectionViaApi(
  request: APIRequestContext,
  projectId: string,
  input: CollectionInput,
): Promise<string> {
  const response = await request.post(instagramCollectionsUrl(projectId), {
    data: { openedBy: 'grok-login-reading', ...input },
  })
  await expectStatus(response, HTTP_CREATED)
  return ((await response.json()) as { id: string }).id
}

export async function saveInstagramSessionViaApi(
  request: APIRequestContext,
  projectId: string,
  collection: { id: string; startedAt: string },
  session: SessionInput,
): Promise<void> {
  const url = `${instagramCollectionsUrl(projectId)}/${collection.id}/steps/${session.step}/sessions/${session.number}`
  const response = await request.put(url, {
    data: {
      collectionStartedAt: collection.startedAt,
      step: session.step,
      session: session.number,
      readAt: session.readAt,
      pages: [{ number: 1, url: 'https://www.instagram.com/explore/tags/meetingminutes/', place: 'instagram' }],
      records: session.records,
      notMeasured: [],
      notice: null,
      missing: session.missing ?? [],
      recordCount: session.records.length,
      end: true,
    },
  })
  await expectStatus(response, HTTP_CREATED)
}

export async function answerOpenInstagramQuestionsViaApi(
  request: APIRequestContext,
  projectId: string,
  collectionId: string,
): Promise<void> {
  const url = `${instagramCollectionsUrl(projectId)}/${collectionId}`
  const response = await request.get(url)
  expect(response.status()).toBe(HTTP_OK)
  const { steps } = (await response.json()) as { steps: { missing: { part: string; reason: string }[] }[] }
  const openAnswers = steps[1].missing.find(({ part }) => part === 'respostas')!

  for (const questionId of openAnswers.reason.split(': ')[1].split(', ')) {
    const saved = await request.put(`${url}/answers/${questionId}`, { data: SETTLED_ANSWER })
    expect(saved.ok(), await saved.text()).toBe(true)
  }
}

export async function saveInstagramPostViaApi(
  request: APIRequestContext,
  projectId: string,
  collectionId: string,
  post: PostInput,
): Promise<void> {
  const speech = post.speech ? [{ startSeconds: 0, endSeconds: 4, text: post.speech }] : null
  const speechReason = speech ? {} : { 'facts.speech': 'O vídeo do exemplo não teve a fala transcrita' }
  const response = await request.put(`${instagramCollectionsUrl(projectId)}/${collectionId}/posts/${post.code}`, {
    data: {
      link: reelUrl(post.code),
      readAt: `${post.publishedAt}T12:00:00-03:00`,
      account: post.account,
      accountType: post.accountType,
      language: post.language,
      publishedAt: post.publishedAt,
      publishedAtSource: 'post-page',
      format: 'video',
      topics: [
        {
          topic: post.topic,
          confirmed: !post.unconfirmedReason,
          reason: post.unconfirmedReason ?? 'O vídeo trata do tema',
          origin: 'hashtag',
          source: 'meetingminutes',
        },
      ],
      facts: {
        followers: 1200,
        publicPageViews: null,
        likes: post.likes,
        comments: 12,
        durationSeconds: 31,
        firstSentence: post.firstSentence,
        caption: 'Legenda do vídeo de exemplo',
        captionHashtags: ['meetingminutes'],
        mentionedBrands: ['Cally'],
        screenText: 'Texto na tela do exemplo',
        whatHappens: 'A pessoa mostra a ata pronta',
        ending: 'Convite para testar',
        speechLanguage: post.language,
        speech,
        asksForWordComment: false,
      },
      claudeReading: {
        openingType: 'problema do público',
        opening: 'Abre pelo problema da ata',
        structure: 'Problema, demonstração e convite',
        whyItWorked: 'Mostra o resultado cedo',
        comparedWith: 'Acima do normal da conta',
        tone: 'didactic',
        usesHumor: false,
        videoKind: 'demo',
        productMoment: 'before-end',
        whoAppears: 'one-person',
        speechOrText: 'speech-and-text',
        endingType: 'free-trial',
        narrowSubjects: ['ata em português no celular'],
      },
      notMeasured: { 'facts.publicPageViews': 'A página pública não mostra', ...speechReason },
    },
  })
  await expectStatus(response, HTTP_CREATED)
}

async function expectStatus(response: APIResponse, status: number): Promise<void> {
  expect(response.status(), await response.text()).toBe(status)
}
