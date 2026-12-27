import { describe, expect, it } from 'vitest'
import { makeTiktokPost } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import type { CategorySearch, SearchLanguage } from '@/pages/channel/tiktok/utils/category-searches'
import {
  countCategoryHashtags,
  describeHashtagShare,
  describeMissingHashtags,
  describeSearchesLeftOut,
} from '@/pages/channel/tiktok/utils/category-hashtags'

function video(videoId: string, hashtags: string[]) {
  return { post: makeTiktokPost({ videoId, hashtags }), position: 1, day: 0, brand: null }
}

function search(language: SearchLanguage | null, videos: CategorySearch['videos'], item = 19): CategorySearch {
  return { item, term: 'ata de reunião', language, videos, absence: videos === null ? 'não coletado' : null }
}

describe('countCategoryHashtags', () => {
  it('keeps the five most used hashtags, breaking ties alphabetically', () => {
    const [portuguese] = countCategoryHashtags([
      search('português', [
        video('1', ['zoom', 'ia', 'ata', 'reuniao', 'foco', 'agenda']),
        video('2', ['zoom']),
      ]),
    ])

    expect(portuguese.top).toEqual([
      { tag: 'zoom', videoTotal: 2 },
      { tag: 'agenda', videoTotal: 1 },
      { tag: 'ata', videoTotal: 1 },
      { tag: 'foco', videoTotal: 1 },
      { tag: 'ia', videoTotal: 1 },
    ])
  })

  it('joins spellings and counts a video once across searches and repeated hashtags', () => {
    const shared = video('1', ['#Ata', 'ata'])

    const [portuguese] = countCategoryHashtags([
      search('português', [shared, video('2', ['ATA']), video('3', [])]),
      search('português', [shared], 20),
    ])

    expect(portuguese).toEqual({
      language: 'português',
      searchTotal: 2,
      videoTotal: 3,
      taggedTotal: 2,
      top: [{ tag: 'ata', videoTotal: 2 }],
    })
  })

  it('never adds the languages together and leaves out searches without one', () => {
    const searches = [
      search('português', [video('1', ['ata'])]),
      search('inglês', [video('2', ['ata']), video('3', ['notes'])], 23),
      search(null, [video('4', ['ata'])], 21),
    ]

    const [portuguese, english] = countCategoryHashtags(searches)

    expect(portuguese.top).toEqual([{ tag: 'ata', videoTotal: 1 }])
    expect(english.top).toEqual([
      { tag: 'ata', videoTotal: 1 },
      { tag: 'notes', videoTotal: 1 },
    ])
    expect(describeSearchesLeftOut(searches)).toBe(
      '1 busca com termo diferente do roteiro fica fora destas contagens.',
    )
    expect(describeSearchesLeftOut([...searches, searches[2]])).toBe(
      '2 buscas com termo diferente do roteiro ficam fora destas contagens.',
    )
    expect(describeSearchesLeftOut([search('português', []), search(null, null, 30)])).toBeNull()
  })

  it.each([
    ['not saved', search('português', null), 'não coletado: nenhuma busca em português salva'],
    ['saved without videos', search('português', []), 'nenhum vídeo achado nas buscas em português'],
    ['videos without hashtags', search('português', [video('1', [])]), 'sem dado: nenhuma hashtag nos vídeos achados'],
  ])('explains a language with searches %s', (_case, entry, expected) => {
    expect(describeMissingHashtags(countCategoryHashtags([entry])[0])).toBe(expected)
  })

  it('names the language of the group that is empty and stays quiet when there are hashtags', () => {
    const [portuguese, english] = countCategoryHashtags([search('português', [video('1', ['ata'])])])

    expect(describeMissingHashtags(portuguese)).toBeNull()
    expect(describeMissingHashtags(english)).toBe('não coletado: nenhuma busca em inglês salva')
  })

  it('writes the share of the tagged videos', () => {
    expect(describeHashtagShare(4, 11)).toBe('em 4 dos 11 vídeos com hashtag')
    expect(describeHashtagShare(1, 1)).toBe('no único vídeo com hashtag')
  })
})
