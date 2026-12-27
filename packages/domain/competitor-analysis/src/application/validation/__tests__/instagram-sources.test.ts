import { describe, expect, it } from 'vitest'
import { makeInstagramSources } from '@domain/competitor-analysis/application/__tests__/factories/instagram-answer'
import {
  makeInstagramComment,
  makeInstagramCommentReading,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-comment-reading'
import { makeInstagramCreator } from '@domain/competitor-analysis/application/__tests__/factories/instagram-creator'
import {
  makeInstagramExternalFact,
  makeInstagramExternalPage,
} from '@domain/competitor-analysis/application/__tests__/factories/instagram-external-page'
import { makeInstagramPost } from '@domain/competitor-analysis/application/__tests__/factories/instagram-post'
import { makeInstagramProfile } from '@domain/competitor-analysis/application/__tests__/factories/instagram-profile'
import { CompetitorAnalysisErrorCode } from '@domain/competitor-analysis/application/errors/competitor-analysis-error-code'
import {
  checkSources,
  InstagramCollectionMaterial,
  listSourceReferences,
  listVisualSourceReferences,
} from '@domain/competitor-analysis/application/validation/instagram-sources'

const material: InstagramCollectionMaterial = {
  posts: [makeInstagramPost({ code: 'ABC' })],
  profiles: [
    makeInstagramProfile({ handle: 'brand', followers: 100 }),
    makeInstagramProfile({ handle: 'unread', followers: null }),
  ],
  creators: [makeInstagramCreator({ handle: 'creator' })],
  pages: [makeInstagramExternalPage({ facts: [makeInstagramExternalFact({ id: 'reach' })] })],
  commentReadings: [
    makeInstagramCommentReading({ code: 'ABC', comments: [makeInstagramComment({ number: 2 })] }),
  ],
}

const notInCollection = (field: string) => ({
  field,
  code: CompetitorAnalysisErrorCode.SOURCE_NOT_IN_COLLECTION,
})

describe('checkSources', () => {
  it('accepts every source that exists in the collection', () => {
    const sources = makeInstagramSources({
      posts: ['ABC'],
      facts: ['reach'],
      creators: ['creator'],
      profiles: ['brand'],
      comments: [{ postCode: 'ABC', number: 2 }],
    })

    const issues = checkSources({
      references: listSourceReferences('sources', sources),
      material,
    })

    expect(issues.filter((issue) => issue !== null)).toEqual([])
  })

  it('refuses the sources that are not in the collection and profiles without followers', () => {
    const sources = makeInstagramSources({
      posts: ['XYZ'],
      facts: ['other'],
      creators: ['nobody'],
      profiles: ['unread'],
      comments: [{ postCode: 'ABC', number: 9 }],
    })

    const issues = checkSources({
      references: listSourceReferences('sources', sources),
      material,
    })

    expect(issues).toEqual(
      ['posts', 'facts', 'creators', 'profiles', 'comments'].map((kind) =>
        notInCollection(`sources.${kind}[0]`),
      ),
    )
  })

  it('checks the sources of table rows, quotes and videos', () => {
    const references = listVisualSourceReferences('visuals', [
      {
        kind: 'table',
        title: 'Table',
        note: null,
        columns: [],
        rows: [
          { id: 'a', cells: [], source: null },
          { id: 'b', cells: [], source: { post: 'XYZ' } },
        ],
      },
      {
        kind: 'quotes',
        title: 'Quotes',
        note: null,
        quotes: [
          { id: 'q', source: { fact: 'other' }, text: null, translation: null, context: 'context' },
        ],
      },
      { kind: 'videos', title: 'Videos', note: null, postCodes: ['ABC', 'XYZ'] },
    ])

    const issues = checkSources({ references, material }).filter((issue) => issue !== null)

    expect(issues).toEqual(
      ['visuals[0].rows[1].source', 'visuals[1].quotes[0].source', 'visuals[2].postCodes[1]'].map(
        notInCollection,
      ),
    )
  })
})
