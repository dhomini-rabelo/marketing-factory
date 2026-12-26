import { describe, expect, it } from 'vitest'
import { buildFoundCompetitor, buildPost, postUrl } from '@/pages/x/__tests__/x-competitor-fixtures'
import { openXCompetitor } from '@/pages/x/__tests__/x-competitor-page'
import { buildCreatorsDocument } from '@/pages/x/__tests__/x-creators-fixtures'

describe('XPage fields the bot writes for the team only', () => {
  it('never shows the notes about the limits nor what a finding is for', async () => {
    const competitor = buildFoundCompetitor({
      posts: [buildPost(1)],
      summary: [{ claim: 'Humor rende', evidenceUrls: [postUrl(1)], useForUs: 'Testar humor' }],
      limits: { postsSeen: 10, notes: 'Nota interna da empresa', missing: [] },
    })
    const creators = buildCreatorsDocument({
      summary: [{ claim: 'Tutorial rende', evidenceUrls: [], useForUs: 'Gravar tutorial' }],
      limits: { postsSeen: 10, notes: 'Nota interna dos criadores', missing: [] },
    })
    await openXCompetitor(competitor, {}, { creators })

    expect(document.body).toHaveTextContent('Humor rende')
    expect(document.body).toHaveTextContent('Tutorial rende')
    for (const hidden of [
      'Nota interna da empresa',
      'Testar humor',
      'Gravar tutorial',
      'Nota interna dos criadores',
    ]) {
      expect(document.body).not.toHaveTextContent(hidden)
    }
  })
})
