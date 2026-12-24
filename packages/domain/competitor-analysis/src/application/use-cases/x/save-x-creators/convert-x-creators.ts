import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { convertXSignals } from '@domain/competitor-analysis/application/utils/convert-x-content'
import { redactXHandles } from '@domain/competitor-analysis/application/utils/x-handles'
import { toXThirdPartyUrl } from '@domain/competitor-analysis/application/utils/x-url'
import type { XCreatorsDocument } from '@domain/competitor-analysis/enterprise/entities/x-round-document'

export function convertXCreators(input: {
  data: XInput<XCreatorsDocument>
  keptHandles: Set<string>
}): XInput<XCreatorsDocument> {
  const { data, keptHandles } = input

  return {
    ...data,
    signals: convertXSignals(data.signals, keptHandles),
    outOfFilter: data.outOfFilter.map((post) => ({
      ...post,
      url: toXThirdPartyUrl(post.url),
      text: redactXHandles(post.text, keptHandles),
    })),
  }
}
