import { afterEach, describe, expect, it, vi } from 'vitest'
import { sendMaterials } from './send-materials'

const MAXIMUM_BODY_BYTES = 800 * 1024

type Sent = { url: string; method: string | undefined; body: string }

function captureRequests() {
  const sent: Sent[] = []

  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    sent.push({ url, method: options.method, body: String(options.body) })

    return new Response(JSON.stringify({ created: 0, updated: 0 }), { status: 200 })
  })

  return sent
}

function makeItems(total: number, text = 'pão') {
  return Array.from({ length: total }, (_, position) => ({
    kind: 'video',
    itemKey: `video-${position}`,
    data: { details: [{ label: 'Descrição', value: text }] },
  }))
}

function send(items: ReturnType<typeof makeItems>) {
  return sendMaterials({ apiUrl: 'http://api.test', projectId: 'project', research: 'youtube', items })
}

function keysOf(sent: Sent[]) {
  return sent.flatMap(({ body }) => JSON.parse(body).items.map((item: { itemKey: string }) => item.itemKey))
}

describe('sendMaterials', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends five hundred and one items in two batches, in order', async () => {
    const sent = captureRequests()
    const items = makeItems(501)

    await send(items)

    expect(sent.map(({ body }) => JSON.parse(body).items.length)).toEqual([500, 1])
    expect(sent[0]).toMatchObject({
      url: 'http://api.test/projects/project/research-materials/youtube',
      method: 'PUT',
    })
    expect(keysOf(sent)).toEqual(items.map((item) => item.itemKey))
  })

  it('keeps every batch within eight hundred kilobytes, counted in bytes', async () => {
    const sent = captureRequests()
    const items = makeItems(30, 'ã'.repeat(20000))

    await send(items)

    expect(sent.length).toBeGreaterThan(1)
    expect(sent.every(({ body }) => Buffer.byteLength(body) <= MAXIMUM_BODY_BYTES)).toBe(true)
    expect(keysOf(sent)).toEqual(items.map((item) => item.itemKey))
  })

  it('sends an item bigger than a batch alone, without cutting it', async () => {
    const sent = captureRequests()
    const items = [...makeItems(1, 'a'.repeat(MAXIMUM_BODY_BYTES)), ...makeItems(1)]

    await send(items)

    expect(sent.map(({ body }) => JSON.parse(body).items)).toEqual([[items[0]], [items[1]]])
  })

  it('sends nothing when there is no item', async () => {
    const sent = captureRequests()

    await send([])

    expect(sent).toEqual([])
  })
})
