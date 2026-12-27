import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import { redactXHandles } from '@domain/competitor-analysis/application/utils/x-handles'
import {
  toXReferenceKey,
  toXThirdPartyUrl,
} from '@domain/competitor-analysis/application/utils/x-url'
import { X_MAX_LENGTH } from '@domain/competitor-analysis/application/validation/x-fields'
import {
  XSignal,
  XSignalOrigin,
  XSummaryItem,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const THIRD_PARTY_SIGNAL_ORIGINS: string[] = [XSignalOrigin.MENTION, XSignalOrigin.CATEGORY]

export function redactXText(text: string, keptHandles: Set<string>): string {
  const isTooLong = text.trim().length > X_MAX_LENGTH.OPENED_POST_TEXT

  return isTooLong ? text : redactXHandles(text, keptHandles)
}

export function redactXOptionalText(text: string | null, keptHandles: Set<string>): string | null {
  return text === null ? null : redactXText(text, keptHandles)
}

export function convertXSignals(
  signals: XInput<XSignal>[],
  keptHandles: Set<string>,
): XInput<XSignal>[] {
  return signals.map((signal) => ({
    ...signal,
    id: signal.id.trim(),
    quote: redactXText(signal.quote, keptHandles),
    quotePt: redactXOptionalText(signal.quotePt, keptHandles),
    sourceUrl: THIRD_PARTY_SIGNAL_ORIGINS.includes(signal.origin)
      ? toXThirdPartyUrl(signal.sourceUrl)
      : signal.sourceUrl,
    itemUrl: signal.itemUrl === null ? null : toXThirdPartyUrl(signal.itemUrl),
  }))
}

export function convertXEvidenceUrls(urls: string[], thirdPartyUrls: string[]): string[] {
  const thirdPartyKeys = new Set(thirdPartyUrls.map(toXReferenceKey))

  return urls.map((url) => (thirdPartyKeys.has(toXReferenceKey(url)) ? toXThirdPartyUrl(url) : url))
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
