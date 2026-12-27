import type { InstagramExternalPage } from '@/api/models/instagram'

export function selectQuestionPages(
  pages: InstagramExternalPage[],
  questionId: string,
): InstagramExternalPage[] {
  return pages
    .map((page) => ({
      ...page,
      facts: page.facts.filter((fact) => fact.questionIds.includes(questionId)),
    }))
    .filter((page) => page.facts.length > 0)
}

export function hasPageLinkedToQuestion(pages: InstagramExternalPage[]): boolean {
  return pages.some((page) => page.facts.some((fact) => fact.questionIds.length > 0))
}

export function countOpenedPagesWithoutFacts(pages: InstagramExternalPage[]): number {
  return pages.filter((page) => page.facts.length === 0 && page.unavailableReason === null).length
}

export function selectUnopenedPages(pages: InstagramExternalPage[]): InstagramExternalPage[] {
  return pages.filter((page) => page.unavailableReason !== null)
}
