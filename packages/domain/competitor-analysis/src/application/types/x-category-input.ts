import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import type {
  XCategoryDocument,
  XCategoryPost,
  XCategoryTerm,
} from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export type XCategoryInput = XInput<
  Omit<XCategoryDocument, 'posts' | 'terms'> & {
    posts: XCategoryPost[]
    terms: XCategoryTerm[]
  }
>
