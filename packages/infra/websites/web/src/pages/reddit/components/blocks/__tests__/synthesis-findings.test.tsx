import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain, sampleFinding } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { SynthesisFindings } from '@/pages/reddit/components/blocks/findings/synthesis-findings'

describe('SynthesisFindings', () => {
  it('shows the confidence tag, its note and the sources only on findings that have them', () => {
    renderBlock(
      <SynthesisFindings
        findings={[
          sampleFinding,
          {
            ...sampleFinding,
            number: 3,
            title: plain('Preço visível vende'),
            confidence: { level: 'forte', note: plain('três bairros'), sources: plain('parte dos fornos') },
          },
        ]}
      />,
    )

    const [untagged, tagged] = screen.getAllByRole('article')
    expect(untagged).not.toHaveTextContent('Confiança')
    expect(tagged).toHaveTextContent('Confiança forte')
    expect(tagged).toHaveTextContent('três bairros')
    expect(tagged).toHaveTextContent('parte dos fornos')
    expect(screen.getByRole('heading', { name: '3 Preço visível vende' })).toBeInTheDocument()
  })
})
