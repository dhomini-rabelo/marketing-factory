export const API_ROUTES = {
  projects: {
    list: '/projects',
    detail: (projectId: string) => `/projects/${projectId}`,
  },
  documents: {
    list: (projectId: string) => `/projects/${projectId}/documents`,
    detail: (projectId: string, slug: string) => `/projects/${projectId}/documents/${slug}`,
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
  seo: {
    rounds: (projectId: string) => `/projects/${projectId}/seo/rounds`,
    round: (projectId: string, roundId: string) => `/projects/${projectId}/seo/rounds/${roundId}`,
    competitor: (projectId: string, roundId: string, competitorName: string) =>
      `/projects/${projectId}/seo/rounds/${roundId}/competitors/${encodeURIComponent(competitorName)}`,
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
