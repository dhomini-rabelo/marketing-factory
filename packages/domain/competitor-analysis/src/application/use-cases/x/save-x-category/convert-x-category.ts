import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  convertXSignals,
  redactXOptionalText,
  redactXText,
} from '@domain/competitor-analysis/application/utils/convert-x-content'
import { toXThirdPartyUrl } from '@domain/competitor-analysis/application/utils/x-url'
import type { XCategoryDocument } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export function convertXCategory(input: {
  data: XInput<XCategoryDocument>
  keptHandles: Set<string>
}): XInput<XCategoryDocument> {
  const { data, keptHandles } = input

  return {
    ...data,
    signals: convertXSignals(data.signals, keptHandles),
    posts: data.posts.map((post) => ({
      ...post,
      url: toXThirdPartyUrl(post.url),
      text: redactXText(post.text, keptHandles),
      textPt: redactXOptionalText(post.textPt, keptHandles),
    })),
    terms: data.terms.map((term) => ({
      ...term,
      term: redactXText(term.term, keptHandles),
      quoteUrls: term.quoteUrls.map(toXThirdPartyUrl),
    })),
    requests: data.requests.map((request) => ({
      ...request,
      url: toXThirdPartyUrl(request.url),
      text: redactXText(request.text, keptHandles),
      textPt: redactXOptionalText(request.textPt, keptHandles),
    })),
  }
}
