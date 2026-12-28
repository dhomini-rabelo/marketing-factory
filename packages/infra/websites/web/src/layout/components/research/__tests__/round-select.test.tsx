import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { RoundSelect } from '@/layout/components/research/round-select'

const OPTIONS = [
  { id: 'round-2', label: 'Rodada 02/12' },
  { id: 'round-1', label: 'Rodada 01/12' },
  { id: 'round-3', label: 'Rodada 03/12' },
]

describe('RoundSelect', () => {
  it('lists the options in the received order and marks the selected one', () => {
    render(<RoundSelect options={OPTIONS} selectedId="round-1" onSelect={vi.fn()} />)

    const select = screen.getByRole('combobox', { name: 'Rodada' })
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Rodada 02/12',
      'Rodada 01/12',
      'Rodada 03/12',
    ])
    expect(select).toHaveValue('round-1')
    expect(screen.queryByRole('option', { name: 'Escolha a rodada' })).not.toBeInTheDocument()
  })

  it('calls onSelect with the id of the chosen round', async () => {
    const onSelect = vi.fn()
    render(<RoundSelect options={OPTIONS} selectedId="round-2" onSelect={onSelect} />)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rodada' }), 'Rodada 03/12')

    expect(onSelect).toHaveBeenCalledExactlyOnceWith('round-3')
  })

  it('asks to choose a round and marks none when nothing is selected', () => {
    render(<RoundSelect options={OPTIONS} selectedId={null} onSelect={vi.fn()} />)

    const placeholder = screen.getByRole<HTMLOptionElement>('option', { name: 'Escolha a rodada' })
    expect(placeholder).toBeDisabled()
    expect(placeholder.selected).toBe(true)
    for (const option of OPTIONS) {
      expect(screen.getByRole<HTMLOptionElement>('option', { name: option.label }).selected).toBe(false)
    }
  })
})
