import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { AnalysisConclusions } from '@/pages/channel/linkedin/components/analysis/analysis-conclusions'
import { buildAnalysis, EVIDENCE_URL } from '@/pages/channel/linkedin/utils/__tests__/analysis-factory'

describe('AnalysisConclusions', () => {
  it('numbers the conclusions and keeps evidence closed at first', () => {
    render(<AnalysisConclusions conclusions={buildAnalysis().conclusions} />)

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(within(items[0]).getByText('1')).toBeInTheDocument()
    expect(within(items[1]).getByText('2')).toBeInTheDocument()
    expect(screen.queryByText('Post de 120 reações em carrossel')).not.toBeInTheDocument()
    expect(within(items[1]).getByText('· sem evidências citadas')).toBeInTheDocument()
  })

  it('opens and closes the evidence with a safe link to the post', async () => {
    const user = userEvent.setup()
    render(<AnalysisConclusions conclusions={buildAnalysis().conclusions} />)

    const toggle = screen.getByRole('button', { name: /1 evidência/ })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await user.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText('Post de 120 reações em carrossel')).toBeInTheDocument()
    const link = screen.getByRole('link', { name: 'Ver post' })
    expect(link).toHaveAttribute('href', EVIDENCE_URL)
    expect(link).toHaveAttribute('target', '_blank')
    expect(link).toHaveAttribute('rel', 'noopener noreferrer')

    await user.click(toggle)

    expect(screen.queryByText('Post de 120 reações em carrossel')).not.toBeInTheDocument()
  })
})
