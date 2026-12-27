import { TiktokCallToAction, TiktokTone } from '@/api/models/tiktok-round-data'
import type { AnnotatedItem } from '@/pages/channel/tiktok/utils/annotated-items'
import { MIN_SAMPLE_SIZE } from '@/pages/channel/tiktok/utils/markets'
import { readListed } from '@/pages/channel/tiktok/utils/round-values'

const UNKNOWN_VALUE: string = TiktokTone.UNKNOWN

const ABSENT_LABELS: Record<string, string> = {
  [TiktokCallToAction.NONE]: TiktokCallToAction.NONE,
  '': 'sem texto na tela',
}

const SHEET_READERS = {
  theme: (item: AnnotatedItem) => item.sheet.theme.text,
  pain: (item: AnnotatedItem) => item.sheet.pain.text,
  promise: (item: AnnotatedItem) => item.sheet.promise.text,
  callToAction: (item: AnnotatedItem) => readListed(item.callToAction),
  onScreenText: (item: AnnotatedItem) => item.sheet.onScreenText,
  tone: (item: AnnotatedItem) => readListed(item.sheet.tone),
  humor: (item: AnnotatedItem) => item.sheet.humor,
  speaker: (item: AnnotatedItem) => readListed(item.sheet.speaker),
  mediaFormat: (item: AnnotatedItem) => readListed(item.sheet.mediaFormat),
  videoType: (item: AnnotatedItem) =>
    item.sheet.videoType === null ? null : readListed(item.sheet.videoType),
}

export type TallyKey = keyof typeof SHEET_READERS

export type TallyRow = {
  label: string
  count: number
  adCount: number
  videoCount: number
  items: AnnotatedItem[]
  isSeenOnce: boolean
  isTooFewToCompare: boolean
}

export type Tally = {
  rows: TallyRow[]
  total: number
  unknownItems: AnnotatedItem[]
  absentItems: AnnotatedItem[]
  absentLabel: string | null
  isSmallSample: boolean
}

function buildRow(label: string, items: AnnotatedItem[]): TallyRow {
  const adCount = items.filter((item) => item.source === 'ad').length

  return {
    label,
    count: items.length,
    adCount,
    videoCount: items.length - adCount,
    items,
    isSeenOnce: items.length === 1,
    isTooFewToCompare: adCount < MIN_SAMPLE_SIZE,
  }
}

export function tallyBy(
  items: AnnotatedItem[],
  readValue: (item: AnnotatedItem) => string | null,
): Tally {
  const unknownItems: AnnotatedItem[] = []
  const absentItems: AnnotatedItem[] = []
  const groups = new Map<string, AnnotatedItem[]>()
  let absentLabel: string | null = null
  let total = 0

  items.forEach((item) => {
    const value = readValue(item)
    if (value === null) return
    total += 1

    if (value === UNKNOWN_VALUE) {
      unknownItems.push(item)
    } else if (Object.hasOwn(ABSENT_LABELS, value)) {
      absentItems.push(item)
      absentLabel = ABSENT_LABELS[value]
    } else {
      groups.set(value, [...(groups.get(value) ?? []), item])
    }
  })

  const rows = [...groups].map(([label, group]) => buildRow(label, group))
  const hasItems = total > 0

  return {
    rows: rows.sort((first, second) => second.count - first.count),
    total,
    unknownItems,
    absentItems,
    absentLabel,
    isSmallSample: hasItems && total < MIN_SAMPLE_SIZE,
  }
}

export function tallySheets(items: AnnotatedItem[], key: TallyKey): Tally {
  return tallyBy(items, SHEET_READERS[key])
}
