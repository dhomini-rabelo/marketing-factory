export const QUERY_KEYS = {
  projects: () => ['projects'] as const,
  project: (projectId: string) => ['projects', projectId] as const,
  documents: (projectId: string) => ['projects', projectId, 'documents'] as const,
  document: (projectId: string, slug: string) =>
    ['projects', projectId, 'documents', slug] as const,
  calendarPosts: (projectId: string) => ['projects', projectId, 'calendar', 'posts'] as const,
  channels: (projectId: string) => ['projects', projectId, 'channels'] as const,
  channel: (projectId: string, channel: string) =>
    ['projects', projectId, 'channels', channel] as const,
  seoScore: (projectId: string) => ['projects', projectId, 'seo-score'] as const,
  competitors: (projectId: string) => ['projects', projectId, 'competitors'] as const,
  linkedinCompetitors: (projectId: string) =>
    ['projects', projectId, 'linkedin-competitors'] as const,
  linkedinCompetitor: (projectId: string, competitorName: string) =>
    ['projects', projectId, 'linkedin-competitors', competitorName] as const,
  linkedinAnalysis: (projectId: string) => ['projects', projectId, 'linkedin-analysis'] as const,
  seoRounds: (projectId: string) => ['projects', projectId, 'seo', 'rounds'] as const,
  seoRound: (projectId: string, roundId: string) =>
    ['projects', projectId, 'seo', 'rounds', roundId] as const,
  seoCompetitor: (projectId: string, roundId: string, competitorName: string) =>
    ['projects', projectId, 'seo', 'rounds', roundId, 'competitors', competitorName] as const,
  tiktokRounds: (projectId: string) => ['projects', projectId, 'tiktok', 'rounds'] as const,
  tiktokRound: (projectId: string, roundId: string) =>
    ['projects', projectId, 'tiktok', 'rounds', roundId] as const,
  marketResearch: (projectId: string) => ['projects', projectId, 'market-research'] as const,
  youtubeResearch: (projectId: string) => ['projects', projectId, 'youtube-research'] as const,
  youtubeCollection: (projectId: string) => ['projects', projectId, 'youtube-collection'] as const,
  researchMaterialCounts: (projectId: string, research: string) =>
    ['projects', projectId, 'research-materials', research, 'counts'] as const,
  researchMaterials: (projectId: string, research: string, kind: string) =>
    ['projects', projectId, 'research-materials', research, 'items', kind] as const,
  researchMaterial: (projectId: string, research: string, materialId: string) =>
    ['projects', projectId, 'research-materials', research, 'item', materialId] as const,
  instagramCollections: (projectId: string) =>
    ['projects', projectId, 'instagram', 'collections'] as const,
  instagramCollection: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId] as const,
  instagramLinks: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'links'] as const,
  instagramLibrary: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'library'] as const,
  instagramCreators: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'creators'] as const,
  instagramExternalPages: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'external-pages'] as const,
  instagramComparisons: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'comparisons'] as const,
  instagramAnswers: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'answers'] as const,
  instagramSummary: (projectId: string, collectionId: string) =>
    ['projects', projectId, 'instagram', 'collections', collectionId, 'summary'] as const,
  instagramBrandSheet: (params: {
    projectId: string
    collectionId: string
    competitorId: string
  }) =>
    [
      'projects',
      params.projectId,
      'instagram',
      'collections',
      params.collectionId,
      'competitors',
      params.competitorId,
      'sheet',
    ] as const,
  instagramPost: (params: { projectId: string; collectionId: string; code: string }) =>
    [
      'projects',
      params.projectId,
      'instagram',
      'collections',
      params.collectionId,
      'posts',
      params.code,
    ] as const,
  searchSnapshots: (projectId: string) => ['projects', projectId, 'search-snapshots'] as const,
  searchSnapshot: (projectId: string, snapshotId: string) =>
    ['projects', projectId, 'search-snapshots', snapshotId] as const,
  xRounds: (projectId: string) => ['projects', projectId, 'x', 'rounds'] as const,
  xRound: (projectId: string, roundId: string) =>
    ['projects', projectId, 'x', 'rounds', roundId] as const,
  xIndicators: (projectId: string, roundId: string) =>
    ['projects', projectId, 'x', 'rounds', roundId, 'indicators'] as const,
  xCompetitor: (projectId: string, roundId: string, competitorName: string) =>
    ['projects', projectId, 'x', 'rounds', roundId, 'competitors', competitorName] as const,
}
