import type { XSignal } from '@/api/models/x-competitor'
import type { XIndicator } from '@/api/models/x-indicators'
import { groupXSignalTopics, type XSignalTopic } from '@/pages/x/utils/x-signal-topics'
import { normalizeXTopic } from '@/pages/x/utils/x-topics'

export type XRequestTopic = XSignalTopic & {
  countKey: string
}

export const X_VISIBLE_REQUEST_TOPICS = 5

const KEY_PREFIX = 'category/signals/topic/'
const COUNT_SUFFIX = '/count'

export function listXRequestTopics(
  signals: XSignal[],
  indicators: XIndicator[],
): XRequestTopic[] {
  const segments = indicators
    .filter(({ key }) => key.startsWith(KEY_PREFIX) && key.endsWith(COUNT_SUFFIX))
    .map(({ key }) => key.slice(KEY_PREFIX.length, -COUNT_SUFFIX.length))

  return groupXSignalTopics(signals).map((topic) => {
    const segment =
      segments.find(
        (item) => normalizeXTopic(decodeURIComponent(item)) === normalizeXTopic(topic.label),
      ) ?? encodeURIComponent(topic.label)

    return { ...topic, countKey: `${KEY_PREFIX}${segment}${COUNT_SUFFIX}` }
  })
}
