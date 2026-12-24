import { expect, type Page } from '@playwright/test'

export const SEO_TAB_LABELS = [
  'Calendário',
  'Desempenho dos posts',
  'Planejamento',
  'Site no Google',
  'Palavras-chave',
  'Pesquisa inicial',
  'Pesquisa avançada',
]

export const SEO_MENU_LINK_NAME = /^(\d+\s*)?SEO$/

export function seoTabBar(page: Page) {
  return page.getByRole('navigation', { name: 'Abas de SEO' })
}

export async function openSeoTab(page: Page, label: string) {
  const tab = seoTabBar(page).getByRole('link', { name: label, exact: true })
  await tab.click()
  await expect(tab).toHaveAttribute('aria-current', 'page')
}
