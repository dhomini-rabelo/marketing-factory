import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { makeTiktokPages } from '@/pages/channel/tiktok/__tests__/tiktok-round-factory'
import { ExpandableRow } from '@/pages/channel/tiktok/components/expandable-row'
import { measureProfile } from '@/pages/channel/tiktok/utils/brand-readings'
import {
  describeLastPost,
  describeMedianBase,
  describeStandstill,
} from '@/pages/channel/tiktok/utils/describe-readings'

describe('expandable row with a merged cell', () => {
  it('spans the merged cell and keeps the detail as wide as the table', async () => {
    render(
      <table>
        <tbody>
          <ExpandableRow label="Ficha" cells={['nome', { content: 'sem perfil', span: 4 }, 'vídeo']}>
            detalhe
          </ExpandableRow>
        </tbody>
      </table>,
    )

    expect(screen.getByRole('cell', { name: 'sem perfil' })).toHaveAttribute('colspan', '4')
    expect(screen.getByRole('cell', { name: 'nome' })).not.toHaveAttribute('colspan')

    await userEvent.click(screen.getByRole('button', { name: 'Ficha' }))

    expect(screen.getByRole('cell', { name: 'detalhe' })).toHaveAttribute('colspan', '7')
  })
})

describe('profile readings shared by the summary and the creators chapter', () => {
  it('describes the last post, the standstill and the median base of a profile', () => {
    const study = makeTiktokPages()
    const measured = measureProfile(study, study.profiles[0])!

    expect(describeLastPost(measured)).toMatch(/\d{4}/)
    expect(describeStandstill(measured)).toBeNull()
    expect(describeMedianBase(measured)).toBeNull()
  })
})
