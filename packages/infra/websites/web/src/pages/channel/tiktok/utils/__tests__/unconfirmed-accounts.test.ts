import { describe, expect, it } from 'vitest'
import type { TiktokEvidence, TiktokRoundData } from '@/api/models/tiktok-round-data'
import { makeMeasuredPages } from '@/pages/channel/tiktok/__tests__/measured-pages'
import {
  makeTiktokAnnotationEvidence,
  makeTiktokInsideVideo,
  makeTiktokRoundData,
  makeTiktokWebEvidence,
} from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { listCitedUnconfirmed } from '@/pages/channel/tiktok/utils/unconfirmed-accounts'

function makeData(): TiktokRoundData {
  const study = makeMeasuredPages()
  const meetgeekPost = study.posts.find((post) => post.account === 'meetgeek')
  const tldvPost = study.posts.find((post) => post.account === 'tldv.io')

  return {
    ...makeTiktokRoundData(),
    scriptVersion: 2,
    tiktokPages: {
      ...study,
      insideVideos: [
        makeTiktokInsideVideo({ item: 25, videoId: meetgeekPost?.videoId }),
        makeTiktokInsideVideo({ item: 26, videoId: tldvPost?.videoId }),
      ],
    },
  }
}

function findVideoId(account: string): string {
  return makeMeasuredPages().posts.find((post) => post.account === account)?.videoId ?? ''
}

function listCitedAccounts(evidences: TiktokEvidence[], data: TiktokRoundData = makeData()): string[] {
  const [conclusion] = data.summary.conclusions
  const [{ chapterId }] = conclusion.evidences
  const cited = { ...conclusion, evidences: evidences.map((evidence) => ({ ...evidence, chapterId })) }

  return listCitedUnconfirmed(data, cited).map((profile) => profile.account)
}

describe('listCitedUnconfirmed', () => {
  it.each([
    { way: 'the query of the profile', evidence: makeTiktokAnnotationEvidence({ queryNumber: 3 }) },
    {
      way: 'the query of a video of the account seen inside',
      evidence: makeTiktokAnnotationEvidence({ queryNumber: 25 }),
    },
    {
      way: 'a link to the account',
      evidence: makeTiktokWebEvidence({ url: 'https://www.tiktok.com/@meetgeek/video/1' }),
    },
    {
      way: 'a link without www and with capital letters',
      evidence: makeTiktokWebEvidence({ url: 'https://TikTok.com/@MeetGeek?lang=pt' }),
    },
    {
      way: 'a link on another tiktok subdomain',
      evidence: makeTiktokWebEvidence({ url: 'https://m.tiktok.com/@meetgeek' }),
    },
    {
      way: 'a link with the at sign encoded',
      evidence: makeTiktokWebEvidence({ url: 'https://www.tiktok.com/%40meetgeek/video/1' }),
    },
    {
      way: 'a video link without the account',
      evidence: makeTiktokWebEvidence({
        url: `https://www.tiktok.com/@/video/${findVideoId('meetgeek')}`,
      }),
    },
    {
      way: 'a photo link of its post under another name',
      evidence: makeTiktokWebEvidence({
        url: `https://www.tiktok.com/@someone/photo/${findVideoId('meetgeek')}`,
      }),
    },
  ])('finds the unconfirmed account cited by $way', ({ evidence }) => {
    expect(listCitedAccounts([evidence])).toEqual(['meetgeek'])
  })

  it('lists the account once when several evidences cite it', () => {
    const evidences = [3, 25].map((queryNumber) => makeTiktokAnnotationEvidence({ queryNumber }))

    expect(listCitedAccounts(evidences)).toEqual(['meetgeek'])
  })

  it('ignores confirmed accounts, other links and the brand searches', () => {
    const searches = Array.from({ length: 12 }, (_, offset) =>
      makeTiktokAnnotationEvidence({ queryNumber: offset + 7 }),
    )

    expect(
      listCitedAccounts([
        makeTiktokAnnotationEvidence({ queryNumber: 1 }),
        makeTiktokAnnotationEvidence({ queryNumber: 26 }),
        makeTiktokWebEvidence({ url: 'https://www.tiktok.com/@meetgeek.fans' }),
        makeTiktokWebEvidence({ url: 'https://example.com/@meetgeek' }),
        makeTiktokWebEvidence({ url: 'https://eviltiktok.com/@meetgeek' }),
        makeTiktokWebEvidence({ url: 'https://tiktok.com.example.com/@meetgeek' }),
        makeTiktokWebEvidence({ url: 'tiktok.com/@meetgeek' }),
        makeTiktokWebEvidence({ url: `https://example.com/@/video/${findVideoId('meetgeek')}` }),
        makeTiktokWebEvidence({ url: `https://www.tiktok.com/@/video/${findVideoId('tldv.io')}` }),
        makeTiktokWebEvidence({ url: 'https://www.tiktok.com/@/video/1' }),
        makeTiktokWebEvidence({ url: 'https://www.tiktok.com/%E0%A4%A/video/1' }),
        makeTiktokWebEvidence({ url: 'https://vm.tiktok.com/ZMabc123/' }),
        { origin: 'example', statement: 'made up' },
        ...searches,
      ]),
    ).toEqual([])
  })

  it('finds nothing in a round without script version', () => {
    const data = { ...makeData(), scriptVersion: undefined }

    expect(listCitedAccounts([makeTiktokAnnotationEvidence({ queryNumber: 3 })], data)).toEqual([])
  })
})
