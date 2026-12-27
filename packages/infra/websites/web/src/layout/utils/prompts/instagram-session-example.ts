export function buildInstagramSessionExample({
  collectionStartedAt,
  session,
  firstPage,
}: {
  collectionStartedAt: string
  session: number
  firstPage: number
}) {
  const records = [
    {
      type: 'hashtag',
      tag: 'meetingnotes',
      topic: 'minutes-and-summary',
      language: 'en',
      status: 'approved',
      reason: null,
    },
    {
      type: 'profile',
      handle: 'conta_de_exemplo',
      competitorId: null,
      confirmationEvidence: null,
      language: 'en',
      followers: 8210,
      followersReadAt: collectionStartedAt,
      followersSource: 'https://www.instagram.com/conta_de_exemplo/reels/',
      notMeasured: {},
    },
    {
      type: 'link',
      origin: 'hashtag',
      source: 'meetingnotes',
      position: 1,
      format: 'video',
      link: 'https://www.instagram.com/reel/CODIGO-DE-EXEMPLO/',
      videoTabViews: null,
      videoTabViewsReason: 'a página de hashtag não mostra visualizações',
      openedVideo: {
        author: 'conta_de_exemplo',
        publishedAtText: '12 de março',
        language: 'en',
        likesText: '1,2 mil',
        commentsText: '34',
        matchesTopic: true,
        reason: null,
        caption: 'primeira frase da legenda',
      },
    },
    {
      type: 'link',
      origin: 'video-tab',
      source: 'conta_de_exemplo',
      position: 1,
      format: 'video',
      link: 'https://www.instagram.com/reel/CODIGO-DE-EXEMPLO/',
      videoTabViews: 129000,
      videoTabViewsReason: null,
      openedVideo: null,
    },
  ]

  return {
    collectionStartedAt,
    step: 1,
    session,
    readAt: `${collectionStartedAt}T09:00:00-03:00`,
    pages: [
      {
        number: firstPage,
        url: 'https://www.instagram.com/explore/tags/meetingnotes/',
        place: 'instagram',
      },
    ],
    records,
    notMeasured: [{ item: 'o que você não leu', reason: 'por que não leu' }],
    notice: null,
    missing: [{ part: 'o que ainda falta ler', reason: 'por que falta' }],
    recordCount: records.length,
    end: true,
  }
}
