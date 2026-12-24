import { normalizeXSignalTopic } from '@domain/competitor-analysis/application/utils/list-x-signal-topics'

export type XValueLabels = Map<string, string>

export function collectXValueLabels(labels: string[]): XValueLabels {
  const collected: XValueLabels = new Map()

  for (const label of labels) {
    const normalized = normalizeXValue(label)

    if (!collected.has(normalized)) {
      collected.set(normalized, label.trim())
    }
  }

  return collected
}

export const normalizeXValue = normalizeXSignalTopic
