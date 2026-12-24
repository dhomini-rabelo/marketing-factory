import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import {
  convertXSignals,
  redactXOptionalText,
} from '@domain/competitor-analysis/application/utils/convert-x-content'
import { redactXHandles } from '@domain/competitor-analysis/application/utils/x-handles'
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
    requests: data.requests.map((request) => ({
      ...request,
      url: toXThirdPartyUrl(request.url),
      text: redactXHandles(request.text, keptHandles),
      textPt: redactXOptionalText(request.textPt, keptHandles),
    })),
  }
}
