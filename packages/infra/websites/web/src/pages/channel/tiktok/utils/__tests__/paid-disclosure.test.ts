import { describe, expect, it } from 'vitest'

import {
  makeTiktokInsideVideo,
  makeTiktokPages,
  makeTiktokPost,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import {
  describeDisclosure,
  PaidDisclosure,
  readPaidDisclosure,
} from '@/pages/channel/tiktok/utils/paid-disclosure'

type Opened = boolean | { missing: string }

function readDisclosureOf(hashtags: string[], ...labelsSeen: Opened[]) {
  const post = makeTiktokPost({ hashtags })
  const study = makeTiktokPages({
    posts: [post],
    insideVideos: labelsSeen.map((paidLabelSeen) => makeTiktokInsideVideo({ paidLabelSeen })),
  })
  const reading = readPaidDisclosure(study, post)

  return { ...reading, text: describeDisclosure(reading) }
}

describe('paid disclosure', () => {
  it('reads the paid label as declared, even with a paid hashtag', () => {
    expect(readDisclosureOf(['publi'], true)).toEqual({
      status: PaidDisclosure.DECLARED,
      hashtag: null,
      text: 'publi declarada pelo selo',
    })
  })

  it.each([
    ['publi', '#publi'],
    ['#Publicidade', '#publicidade'],
    ['PARCERIAPAGA', '#parceriapaga'],
    ['#ad', '#ad'],
    ['Sponsored', '#sponsored'],
  ])('reads the hashtag %s as declared', (written, hashtag) => {
    expect(readDisclosureOf(['reuniao', written], false)).toEqual({
      status: PaidDisclosure.DECLARED,
      hashtag,
      text: `publi declarada por hashtag (${hashtag})`,
    })
  })

  it('reads the hashtag of a video that was not opened', () => {
    expect(readDisclosureOf(['publi']).status).toBe(PaidDisclosure.DECLARED)
  })

  it('says no paid notice was seen on an opened video without label or hashtag', () => {
    expect(readDisclosureOf(['reuniao'], false)).toEqual({
      status: PaidDisclosure.NOT_SEEN,
      hashtag: null,
      text: 'sem aviso de publi visto',
    })
  })

  it.each([
    ['the video was not opened', []],
    ['the label is missing from the page', [{ missing: 'página incompleta' }]],
  ])('does not check the disclosure when %s', (_situation, labelsSeen) => {
    expect(readDisclosureOf(['reuniao'], ...labelsSeen)).toEqual({
      status: PaidDisclosure.NOT_CHECKED,
      hashtag: null,
      text: 'publi não conferida',
    })
  })

  it('does not take a hashtag outside the closed list as a declaration', () => {
    expect(readDisclosureOf(['#tldvpartner', 'adobe', 'publicity']).text).toBe(
      'publi não conferida',
    )
  })
})
