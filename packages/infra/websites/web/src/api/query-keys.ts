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
