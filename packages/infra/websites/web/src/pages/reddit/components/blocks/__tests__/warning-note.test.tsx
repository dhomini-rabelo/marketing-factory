import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { plain } from '@/pages/reddit/components/blocks/__tests__/utils/block-samples'
import { renderBlock } from '@/pages/reddit/components/blocks/__tests__/utils/render-block'
import { WarningNote } from '@/pages/reddit/components/blocks/text/warning-note'

describe('WarningNote', () => {
  it('announces the warning as a note', () => {
    renderBlock(<WarningNote text={plain('Contagem feita à mão.')} />)

    expect(screen.getByRole('note')).toHaveTextContent('Contagem feita à mão.')
  })
})
