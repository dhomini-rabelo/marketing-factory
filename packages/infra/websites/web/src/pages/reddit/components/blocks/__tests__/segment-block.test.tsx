import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  buildTally,
  buildTallyRow,
  foldableTable,
  plain,
  sampleCard,
  sampleFinding,
} from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { SegmentBlock } from '@/pages/reddit/components/blocks/segment-block'
import type { Segment } from '@/pages/reddit/utils/research-view'

const around = {
  intro: [{ kind: 'paragraph' as const, text: plain('Texto de abertura.') }],
  outro: [{ kind: 'paragraph' as const, text: plain('Texto de fecho.') }],
}

const samples: { [Kind in Segment['kind']]: { segment: Extract<Segment, { kind: Kind }>; shows: string[] } } = {
  prose: {
    segment: { kind: 'prose', blocks: [{ kind: 'paragraph', text: plain('Só texto.') }] },
    shows: ['Só texto.'],
  },
  warning: { segment: { kind: 'warning', text: plain('Cuidado com a média.') }, shows: ['Cuidado com a média.'] },
  table: {
    segment: { kind: 'table', table: foldableTable, ...around },
    shows: ['Padaria Aurora', 'Texto de abertura.', 'Texto de fecho.'],
  },
  tally: {
    segment: { kind: 'tally', tally: buildTally(), ...around },
    shows: ['Fila na entrega', 'Texto de abertura.', 'Texto de fecho.'],
  },
  pair: {
    segment: {
      kind: 'pair',
      tallies: [
        buildTally({ side: 'brasil', rows: [buildTallyRow('Pão francês')] }),
        buildTally({ side: 'exterior', rows: [buildTallyRow('Baguete')] }),
      ],
      ...around,
    },
    shows: ['Pão francês', 'Baguete', 'Texto de abertura.', 'Texto de fecho.'],
  },
  analyses: {
    segment: { kind: 'analyses', cards: [sampleCard], ...around },
    shows: ['12 de 40 relatos', 'Texto de abertura.', 'Texto de fecho.'],
  },
  'synthesis-findings': {
    segment: { kind: 'synthesis-findings', findings: [sampleFinding], ...around },
    shows: ['O cheiro atrai quem passa', 'Texto de abertura.', 'Texto de fecho.'],
  },
  findings: {
    segment: { kind: 'findings', findings: [sampleFinding], ...around },
    shows: ['O cheiro atrai quem passa', 'Texto de abertura.', 'Texto de fecho.'],
  },
}

describe('SegmentBlock', () => {
  it.each(Object.values(samples))('draws the $segment.kind segment with all of its text', ({ segment, shows }) => {
    renderBlock(<SegmentBlock segment={segment} />)

    for (const text of shows) expect(screen.getByText(text)).toBeInTheDocument()
  })
})
