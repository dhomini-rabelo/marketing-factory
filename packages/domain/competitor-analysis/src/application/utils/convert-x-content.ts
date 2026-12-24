import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { redactXHandles } from '@domain/competitor-analysis/application/utils/x-handles'
import {
  toXReferenceKey,
  toXThirdPartyUrl,
} from '@domain/competitor-analysis/application/utils/x-url'
import {
  XSignal,
  XSignalOrigin,
  XSummaryItem,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const THIRD_PARTY_SIGNAL_ORIGINS: string[] = [XSignalOrigin.MENTION, XSignalOrigin.CATEGORY]

export function redactXOptionalText(
  text: string | null,
  keptHandles: Set<string>,
): string | null {
  return text === null ? null : redactXHandles(text, keptHandles)
}

export function convertXSignals(
  signals: XInput<XSignal>[],
  keptHandles: Set<string>,
): XInput<XSignal>[] {
  return signals.map((signal) => ({
    ...signal,
    quote: redactXHandles(signal.quote, keptHandles),
    quotePt: redactXOptionalText(signal.quotePt, keptHandles),
    sourceUrl: THIRD_PARTY_SIGNAL_ORIGINS.includes(signal.origin)
      ? toXThirdPartyUrl(signal.sourceUrl)
      : signal.sourceUrl,
  }))
}

export function convertXEvidenceUrls(urls: string[], thirdPartyUrls: string[]): string[] {
  const thirdPartyKeys = new Set(thirdPartyUrls.map(toXReferenceKey))

  return urls.map((url) =>
    thirdPartyKeys.has(toXReferenceKey(url)) ? toXThirdPartyUrl(url) : url,
  )
}

export function convertXSummary(
  summary: XInput<XSummaryItem>[],
  thirdPartyUrls: string[],
): XInput<XSummaryItem>[] {
  return summary.map((item) => ({
    ...item,
    evidenceUrls: convertXEvidenceUrls(item.evidenceUrls, thirdPartyUrls),
  }))
}
