import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { XPartState } from '@/pages/x/components/common/x-part-state'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import { XStageStatus } from '@/api/models/x'
import { X_SEARCH_FAILURE_TEXTS, XSearchFailure } from '@/pages/x/utils/x-search-failure'

const HINT = 'Role a tabela para o lado para ver o resto →'

function renderTable() {
  render(
    <XTableCard>
      <div>
        <table />
      </div>
    </XTableCard>,
  )
}

function setWidths(content: number, visible: number) {
  vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockReturnValue(content)
  vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(visible)
}

describe('X table card', () => {
  afterEach(() => vi.restoreAllMocks())

  it('says the table scrolls when columns are out of sight', () => {
    setWidths(760, 310)

    renderTable()

    expect(screen.getByText(HINT)).toBeVisible()
  })

  it('says nothing when the whole table fits', () => {
    setWidths(310, 310)

    renderTable()

    expect(screen.queryByText(HINT)).not.toBeInTheDocument()
  })

  it('puts the empty state of a part inside a card', () => {
    render(
      <XPartState what="pedidos de indicação" stage={XStageStatus.NOT_STARTED} hasData={false}>
        {null}
      </XPartState>,
    )

    expect(screen.getByText(/pedidos de indicação/i).parentElement).toHaveClass(
      'bg-card',
      'rounded-3',
    )
  })

  it('puts the search failure warning of a part with data inside a card', () => {
    render(
      <XPartState
        what="menções"
        stage={XStageStatus.DONE}
        hasData
        searchFailure={XSearchFailure.FAILED}
        footnote={<p>Lacuna anotada</p>}
      >
        {null}
      </XPartState>,
    )

    const warning = screen.getByText(X_SEARCH_FAILURE_TEXTS[XSearchFailure.FAILED])

    expect(warning.parentElement).toHaveClass('bg-card', 'rounded-3')
    expect(warning.parentElement).toContainElement(screen.getByText('Lacuna anotada'))
  })
})
