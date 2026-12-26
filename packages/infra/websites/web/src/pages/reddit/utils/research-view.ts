import type { TallySide } from '@/pages/reddit/utils/research-blocks'

export type ResearchLink = { kind: 'external'; href: string } | { kind: 'document'; slug: string }

export type RichTextNode =
  | { kind: 'text'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'strong'; children: RichText }
  | { kind: 'emphasis'; children: RichText }
  | { kind: 'link'; link: ResearchLink; children: RichText }

export type RichText = RichTextNode[]

export type InlineReader = (source: string) => RichText

export type ProseBlock =
  | { kind: 'paragraph'; text: RichText }
  | { kind: 'quote'; text: RichText }
  | { kind: 'warning'; text: RichText }
  | { kind: 'list'; ordered: boolean; items: RichText[] }

export type TableView = {
  head: RichText[]
  rows: RichText[][]
  visibleColumns: number | null
}

export type TallyQuote = {
  kind: 'quoted' | 'absent'
  text: RichText
}

export type TallyRow = {
  item: RichText
  count: RichText | null
  isSingleSighting: boolean
  quote: TallyQuote
  translation: RichText | null
  source: RichText | null
}

export type TallyView = {
  side: TallySide
  label: string | null
  rows: TallyRow[]
  hiddenRows: TallyRow[]
  apartRows: TallyRow[]
  gaps: RichText[][]
}

export type ConfidenceLevel = 'forte' | 'média' | 'fraca'

export type AnalysisDetail = {
  label: string
  text: RichText
  items: RichText[]
  isHypothesis: boolean
}

export type AnalysisCard = {
  number: number
  title: RichText
  reasoning: RichText | null
  size: RichText | null
  confidence: { level: ConfidenceLevel | null; reason: RichText } | null
  details: AnalysisDetail[]
}

export type Finding = {
  number: number
  title: RichText
  body: RichText
  confidence: { level: ConfidenceLevel; note: RichText; sources: RichText } | null
}

export type CardContent =
  | { kind: 'table'; table: TableView }
  | { kind: 'tally'; tally: TallyView }
  | { kind: 'pair'; tallies: TallyView[] }
  | { kind: 'analyses'; cards: AnalysisCard[] }
  | { kind: 'synthesis-findings'; findings: Finding[] }
  | { kind: 'findings'; findings: Finding[] }

export type CardSegment = CardContent & { intro: ProseBlock[]; outro: ProseBlock[] }

export type Segment =
  | CardSegment
  | { kind: 'prose'; blocks: ProseBlock[] }
  | { kind: 'warning'; text: RichText }

export type GroupView =
  | { kind: 'content'; title: RichText | null; segments: Segment[] }
  | { kind: 'open-questions'; count: number }

export type PartView = {
  title: RichText
  lead: RichText
  groups: GroupView[]
  analysisCount: number
}

export type OpenPart = {
  partId: string
  partName: string
  count: number
  segments: Segment[]
}

export type MissingCount = {
  partId: string
  partName: string
  groupTitle: RichText | null
  sideLabel: string | null
  text: RichText
}

export type Coverage = {
  total: number
  openParts: OpenPart[]
  missing: MissingCount[]
}
