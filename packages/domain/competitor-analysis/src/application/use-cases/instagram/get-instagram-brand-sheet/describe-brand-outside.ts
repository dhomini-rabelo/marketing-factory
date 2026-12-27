import type { InstagramSheetOutsideFact } from '@domain/competitor-analysis/application/use-cases/instagram/get-instagram-brand-sheet/instagram-brand-sheet'
import {
  InstagramExternalPage,
  InstagramSheetField,
} from '@domain/competitor-analysis/enterprise/entities/instagram-external-page'

const NO_PAGE_BRINGS_IT = 'nenhuma página gravada traz este dado'

export function describeBrandOutside(input: {
  pages: InstagramExternalPage[]
  competitorId: string
}): InstagramSheetOutsideFact[] {
  const brandFacts = [...input.pages]
    .sort((left, right) => right.readAt.getTime() - left.readAt.getTime())
    .flatMap((page) =>
      page.facts
        .filter((fact) => fact.brand?.competitorId === input.competitorId)
        .map((fact) => ({ page, fact })),
    )

  return Object.values(InstagramSheetField).map((field) => {
    const newest = brandFacts.find(({ fact }) => fact.brand?.fields.includes(field))

    if (!newest) {
      return {
        field,
        statement: null,
        figure: null,
        url: null,
        readAt: null,
        reason: NO_PAGE_BRINGS_IT,
      }
    }

    return {
      field,
      statement: newest.fact.statement,
      figure: newest.fact.figure,
      url: newest.page.url,
      readAt: newest.page.readAt,
      reason: null,
    }
  })
}
