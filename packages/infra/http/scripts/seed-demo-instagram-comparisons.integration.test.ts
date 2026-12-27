import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { createTestApp, TestApp } from '@infra/http/__tests__/utils/create-test-app'
import { sendJson } from '@infra/http/__tests__/utils/http-client'
import type { InstagramComparisonsHttp } from '@infra/http/presenters/instagram-comparisons-presenter'
import {
  INSTAGRAM_COMPARISONS_DEMO_BRANDS,
  INSTAGRAM_COMPARISONS_DEMO_CREATORS,
  INSTAGRAM_COMPARISONS_DEMO_CROWDED_OPENING,
  INSTAGRAM_COMPARISONS_DEMO_SUBJECT,
  saveInstagramComparisonsDemo,
} from './seed-demo-instagram-comparisons'

const PROJECT = {
  name: 'Demo',
  platform: 'web',
  phase: 'no_customers',
  description: 'Projeto de demonstração',
}

describe('instagram comparisons demo', () => {
  let app: TestApp
  let comparisons: InstagramComparisonsHttp

  function send<Body>(method: string, path: string, body?: unknown) {
    return sendJson<Body>({ baseUrl: app.baseUrl, method, path, body })
  }

  beforeAll(async () => {
    app = await createTestApp()

    const project = await send<{ id: string }>('POST', '/projects', PROJECT)
    const projectPath = `/projects/${project.body.id}`

    await send('PUT', `${projectPath}/competitors`, {
      competitors: INSTAGRAM_COMPARISONS_DEMO_BRANDS.map((name, index) => ({
        name,
        role: index === 0 ? 'main' : 'secondary',
        marketFocus: 'Reuniões online',
        services: 'Notas de reunião',
        features: 'Resumo automático',
        audience: 'Equipes remotas',
        rationale: 'Marca de exemplo',
      })),
    })
    await send('PUT', `${projectPath}/competitors-approval`, { approved: true })

    const collectionId = await saveInstagramComparisonsDemo(app.baseUrl, project.body.id)
    const response = await send<InstagramComparisonsHttp>(
      'GET',
      `${projectPath}/channels/instagram/collections/${collectionId}/comparisons`,
    )
    comparisons = response.body
  })

  afterAll(async () => {
    await app.dispose()
  })

  it('has a question opening that shows up more among the best videos', () => {
    const { bestAgainstCommon } = comparisons
    const opening = bestAgainstCommon.characteristics.find(({ characteristic }) => characteristic === 'opening')

    expect(bestAgainstCommon.best).toHaveLength(6)
    expect(bestAgainstCommon.common).toHaveLength(14)
    expect(opening?.options.find(({ option }) => option === 'pergunta')?.verdict).toBe('more')
  })

  it('has a subject with little offer', () => {
    expect(comparisons.subjects.gaps).toMatchObject([
      {
        subject: INSTAGRAM_COMPARISONS_DEMO_SUBJECT,
        mentions: 5,
        handledBy: [INSTAGRAM_COMPARISONS_DEMO_CREATORS.portuguese],
      },
    ])
  })

  it('has an opening crowded by the four brands', () => {
    const { crowded } = comparisons.subjects

    expect(crowded).toMatchObject([
      { kind: 'opening', name: INSTAGRAM_COMPARISONS_DEMO_CROWDED_OPENING, typicalTimesNormal: 0.8 },
    ])
    expect([...crowded[0].brands].sort()).toEqual([...INSTAGRAM_COMPARISONS_DEMO_BRANDS].sort())
  })
})
