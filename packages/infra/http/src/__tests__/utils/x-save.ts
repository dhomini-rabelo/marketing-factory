import type { XRoundHttp } from '@infra/http/presenters/x-round-presenter'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import { buildXCompetitorPath } from '@infra/http/__tests__/utils/x-api'
import {
  buildXCategory,
  buildXCreators,
  buildXFilledCompetitor,
  buildXSynthesis,
} from '@infra/http/__tests__/utils/x-document-payloads'
import { buildXCompetitor, buildXPost } from '@infra/http/__tests__/utils/x-payloads'

const OTHER_HANDLES: Record<string, string> = {
  'Fireflies.ai': 'firefliesai',
  'Otter.ai': 'otter_ai',
}

export async function saveXCompetitors(baseUrl: string, roundPath: string) {
  const round = await sendJson<XRoundHttp>({ baseUrl, method: 'GET', path: roundPath })
  const { period } = round.body
  const put = (path: string, body: unknown) => sendJson({ baseUrl, method: 'PUT', path, body })
  const saved = [
    await put(buildXCompetitorPath(roundPath, 'tl;dv'), buildXFilledCompetitor(period)),
  ]

  for (const [name, handle] of Object.entries(OTHER_HANDLES)) {
    const post = buildXPost({ handle, postId: '201', publishedOn: '2026-11-05', likes: 10 })

    saved.push(
      await put(
        buildXCompetitorPath(roundPath, name),
        buildXCompetitor({ period, handle, posts: [post] }),
      ),
    )
  }

  return saved
}

export async function saveXDocuments(baseUrl: string, roundPath: string) {
  const put = (path: string, body: unknown) => sendJson({ baseUrl, method: 'PUT', path, body })

  return [
    ...(await saveXCompetitors(baseUrl, roundPath)),
    await put(`${roundPath}/creators`, buildXCreators()),
    await put(`${roundPath}/category`, buildXCategory()),
    await put(`${roundPath}/synthesis`, buildXSynthesis()),
  ]
}
