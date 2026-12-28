export const API_ROUTES = {
  projects: {
    list: '/projects',
    detail: (projectId: string) => `/projects/${projectId}`,
  },
  documents: {
    list: (projectId: string) => `/projects/${projectId}/documents`,
    detail: (projectId: string, slug: string) => `/projects/${projectId}/documents/${slug}`,
  },
  calendarPosts: {
    list: (projectId: string) => `/projects/${projectId}/calendar/posts`,
    images: (projectId: string) => `/projects/${projectId}/calendar/post-images`,
  },
  channels: {
    list: (projectId: string) => `/projects/${projectId}/channels`,
    detail: (projectId: string, channel: string) => `/projects/${projectId}/channels/${channel}`,
  },
  competitors: {
    list: (projectId: string) => `/projects/${projectId}/competitors`,
    detail: (projectId: string, competitorId: string) =>
      `/projects/${projectId}/competitors/${competitorId}`,
    approval: (projectId: string) => `/projects/${projectId}/competitors-approval`,
  },
  linkedinCompetitors: {
    list: (projectId: string) => `/projects/${projectId}/channels/linkedin/competitors`,
    detail: (projectId: string, competitorName: string) =>
      `/projects/${projectId}/channels/linkedin/competitors/${encodeURIComponent(competitorName)}`,
  },
  linkedinAnalysis: {
    detail: (projectId: string) => `/projects/${projectId}/channels/linkedin/analysis`,
  },
  seo: {
    score: (projectId: string) => `/projects/${projectId}/seo-score`,
    rounds: (projectId: string) => `/projects/${projectId}/seo/rounds`,
    round: (projectId: string, roundId: string) => `/projects/${projectId}/seo/rounds/${roundId}`,
    competitor: (projectId: string, roundId: string, competitorName: string) =>
      `/projects/${projectId}/seo/rounds/${roundId}/competitors/${encodeURIComponent(competitorName)}`,
  },
  tiktok: {
    rounds: (projectId: string) => `/projects/${projectId}/channels/tiktok/rounds`,
    round: (projectId: string, roundId: string) =>
      `/projects/${projectId}/channels/tiktok/rounds/${roundId}`,
  },
  marketResearch: {
    detail: (projectId: string) => `/projects/${projectId}/market-research`,
  },
  youtube: {
    research: (projectId: string) => `/projects/${projectId}/youtube-research`,
    collection: (projectId: string) => `/projects/${projectId}/youtube-research/collection`,
  },
  researchMaterials: {
    counts: (projectId: string, research: string) => `/projects/${projectId}/research-materials/${research}`,
    items: (projectId: string, research: string, kind: string, offset: number) =>
      `/projects/${projectId}/research-materials/${research}/items?kind=${kind}&offset=${offset}`,
    item: (projectId: string, research: string, materialId: string) =>
      `/projects/${projectId}/research-materials/${research}/items/${materialId}`,
  },
  instagram: {
    collections: (projectId: string) => `/projects/${projectId}/channels/instagram/collections`,
    collection: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}`,
    links: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/links`,
    library: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/library`,
    creators: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/creators`,
    externalPages: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/external-pages`,
    comparisons: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/comparisons`,
    answers: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/answers`,
    summary: (projectId: string, collectionId: string) =>
      `/projects/${projectId}/channels/instagram/collections/${collectionId}/summary`,
    brandSheet: (params: { projectId: string; collectionId: string; competitorId: string }) =>
      `/projects/${params.projectId}/channels/instagram/collections/${params.collectionId}/competitors/${encodeURIComponent(params.competitorId)}/sheet`,
    post: (params: { projectId: string; collectionId: string; code: string }) =>
      `/projects/${params.projectId}/channels/instagram/collections/${params.collectionId}/posts/${params.code}`,
  },
  searchSnapshots: {
    list: (projectId: string) => `/projects/${projectId}/search-snapshots`,
    detail: (projectId: string, snapshotId: string) =>
      `/projects/${projectId}/search-snapshots/${snapshotId}`,
  },
  xResearch: {
    rounds: (projectId: string) => `/projects/${projectId}/channels/x/rounds`,
    round: (projectId: string, roundId: string) =>
      `/projects/${projectId}/channels/x/rounds/${roundId}`,
    indicators: (projectId: string, roundId: string) =>
      `/projects/${projectId}/channels/x/rounds/${roundId}/indicators`,
    competitor: (projectId: string, roundId: string, competitorName: string) =>
      `/projects/${projectId}/channels/x/rounds/${roundId}/competitors/${encodeURIComponent(competitorName)}`,
  },
}
