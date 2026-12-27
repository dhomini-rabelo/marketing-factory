import { expect, type Locator, type Page } from '@playwright/test'

const CHAPTERS_NAME = 'Capítulos da pesquisa'
export const CHAPTER_NAMES = [
  'Visão geral',
  'O que falam',
  'Pessoas',
  'O que publicam',
  'Categoria',
  'Momentos',
  'Criadores',
  'Espaço vazio',
  'Empresas',
]
export const COMPANY_PARTS = [
  /^O que falam/,
  /^Pessoas/,
  /^O que publica$/,
  /^Momentos/,
  /^Todos os posts/,
  /^Buscas e limites$/,
]
export async function openXChannel(page: Page, projectId: string) {
  await page.goto(`/projects/${projectId}/channels/x`)
}

export function navOf(page: Page) {
  return page.getByRole('navigation', { name: CHAPTERS_NAME })
}

export function chapterOf(page: Page, name: string) {
  return page.getByRole('region', { name, exact: true }).first()
}

export async function openChapter(page: Page, name: string) {
  const item = navOf(page).getByRole('button', { name, exact: true })
  await item.click()
  await expect(item).toHaveAttribute('aria-current', 'true')
  return chapterOf(page, name)
}

export function escapePattern(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function openCompany(page: Page, name: string) {
  const chapter = await openChapter(page, 'Empresas')
  const option = chapter
    .getByRole('group', { name: 'Empresa', exact: true })
    .getByRole('button', { name: new RegExp(`^${escapePattern(name)}\\s*(,|$)`) })
  await option.click()
  await expect(option).toHaveAttribute('aria-pressed', 'true')
  return chapter.getByRole('region', { name, exact: true })
}

export async function openCompanyPart(company: Locator, name: RegExp) {
  const toggle = company.getByRole('button', { name }).and(company.locator('[aria-expanded]')).first()

  if ((await toggle.getAttribute('aria-expanded')) === 'false') await toggle.click()

  await expect(toggle).toHaveAttribute('aria-expanded', 'true')
}
