export enum XIndicatorUnit {
  COUNT = 'count',
  RATIO = 'ratio',
  PERCENT = 'percent',
  PER_WEEK = 'per_week',
}

export enum XIndicatorNote {
  NOT_CALCULATED = 'not_calculated',
  NOT_SHOWN = 'not_shown',
  FEW_POSTS = 'few_posts',
  SMALL_BASE = 'small_base',
}

export type XIndicator = {
  key: string
  value: number | null
  unit: XIndicatorUnit
  sample: number
  note: XIndicatorNote | null
  previous: number | null
}

export type XPostIndicator = {
  competitor: string
  url: string
  interactions: number | null
  multiple: number | null
  quarter: number | null
  quarterRank: number | null
  ageDays: number
  interactionsPerThousandViews: number | null
  amongStrongest: boolean
}
