import { screen } from '@testing-library/react'

export async function findOverviewSection(title: string): Promise<HTMLElement> {
  const heading = await screen.findByRole('heading', { level: 3, name: title })
  return heading.closest('section') as HTMLElement
}
