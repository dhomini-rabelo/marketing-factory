import type { CardContent, CardSegment, ProseBlock, Segment } from '@/pages/reddit/utils/research-view'
import { toPlainText } from '@/pages/reddit/utils/to-plain-text'

export type GroupItem = ProseBlock | CardContent

const PROSE_KINDS = ['paragraph', 'quote', 'warning', 'list']
const HOST_KINDS = ['table', 'tally', 'pair']
const SET_KINDS = [...HOST_KINDS, 'analyses', 'synthesis-findings']
const SOURCE_NOTE_PREFIX = 'Fonte'

function isProse(item: GroupItem): item is ProseBlock {
  return PROSE_KINDS.includes(item.kind)
}

function isOpenSet(segment: Segment | undefined): segment is CardSegment {
  return segment !== undefined && SET_KINDS.includes(segment.kind)
}

function isSourceNote(block: ProseBlock): boolean {
  const text = block.kind === 'list' ? (block.items[0] ?? []) : block.text

  return toPlainText(text).startsWith(SOURCE_NOTE_PREFIX)
}

function placeRun(segments: Segment[], run: ProseBlock[], next: CardContent | null): ProseBlock[] {
  const firstText = run.find((block) => block.kind !== 'warning')

  if (!firstText) {
    segments.push(
      ...run.flatMap((block): Segment[] => (block.kind === 'warning' ? [{ kind: 'warning', text: block.text }] : [])),
    )
    return []
  }

  const previous = segments.at(-1)
  const doesNextHostText = next !== null && HOST_KINDS.includes(next.kind)

  if (isOpenSet(previous) && (isSourceNote(firstText) || !doesNextHostText)) previous.outro = run
  else if (next !== null && SET_KINDS.includes(next.kind)) return run
  else segments.push({ kind: 'prose', blocks: run })

  return []
}

export function assembleSegments(items: GroupItem[]): Segment[] {
  const segments: Segment[] = []
  let run: ProseBlock[] = []

  for (const item of items) {
    if (isProse(item)) {
      run.push(item)
      continue
    }

    const intro = placeRun(segments, run, item)
    segments.push({ ...item, intro, outro: [] })
    run = []
  }

  placeRun(segments, run, null)

  return segments
}
