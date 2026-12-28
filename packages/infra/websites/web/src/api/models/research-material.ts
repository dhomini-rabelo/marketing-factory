export type ResearchName = 'youtube' | 'reddit' | 'x' | 'instagram' | 'linkedin' | 'tiktok'

export type ResearchMaterialKind =
  | 'transcript'
  | 'comments'
  | 'reading'
  | 'video'
  | 'channel'
  | 'post'
  | 'ad'
  | 'creator'
  | 'search'
  | 'page'

export type ResearchTranscript = {
  language: string | null
  origin: string | null
  segments: { startSeconds: number; text: string }[]
}

export type ResearchComment = {
  position: number
  text: string
  likes: number | null
  isReply: boolean
  isFromChannelOwner: boolean
  publishedAt: string | null
}

export type ResearchComments = {
  comments: ResearchComment[]
}

export type ResearchDetail = {
  label: string
  value: string | number | boolean | null
}

export type ResearchDetails = {
  details: ResearchDetail[]
}

export type ResearchMaterialCount = {
  kind: ResearchMaterialKind
  count: number
}

export type ResearchMaterialCounts = {
  counts: ResearchMaterialCount[]
}

export type ResearchMaterialListItem = {
  id: string
  projectId: string
  research: ResearchName
  kind: ResearchMaterialKind
  itemKey: string
  title: string | null
  link: string | null
  collectedAt: string | null
}

export type ResearchMaterialPage = {
  items: ResearchMaterialListItem[]
  total: number
}

export type ResearchMaterial = ResearchMaterialListItem & {
  data: ResearchTranscript | ResearchComments | ResearchDetails
}
