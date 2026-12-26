import { describe, expect, it } from 'vitest'
import { makeXMention } from '@domain/competitor-analysis/application/__tests__/factories/x-competitor'
import { makeXSignal } from '@domain/competitor-analysis/application/__tests__/factories/x-round'
import { getXMentionGroup } from '@domain/competitor-analysis/application/utils/get-x-mention-group'
import {
  XMention,
  XMentionStance,
  XSignalKind,
  XSignalOrigin,
  XSwitchStatus,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

const move = { from: 'Acme', to: null, reason: null, status: XSwitchStatus.THREATENS }

function group(overrides: Partial<XMention>, kind?: XSignalKind, origin = XSignalOrigin.MENTION) {
  const mention = makeXMention({ stance: XMentionStance.NEUTRAL, ...overrides })
  const signals = kind ? [makeXSignal({ kind, origin, sourceUrl: mention.url })] : []

  return getXMentionGroup(mention, signals)
}

describe('getXMentionGroup', () => {
  it('puts a switch in switches unless the signal is a complaint', () => {
    expect(group({ switch: move, stance: XMentionStance.CRITICISM })).toBe('switches')
    expect(group({ switch: move }, XSignalKind.COMPLAINT)).toBe('complaints')
  })

  it('takes criticism or a complaint before comparison', () => {
    expect(group({ stance: XMentionStance.CRITICISM })).toBe('complaints')
    expect(group({ stance: XMentionStance.COMPARISON }, XSignalKind.COMPLAINT)).toBe(
      'complaints',
    )
    expect(group({ stance: XMentionStance.COMPARISON }, XSignalKind.QUESTION)).toBe(
      'comparisons',
    )
  })

  it('takes a question, request or objection before praise', () => {
    for (const kind of [XSignalKind.QUESTION, XSignalKind.REQUEST, XSignalKind.OBJECTION]) {
      expect(group({ stance: XMentionStance.PRAISE }, kind)).toBe('requests')
    }
  })

  it('tells praise from a plain mention, ignoring signals that are not from a mention', () => {
    expect(group({ stance: XMentionStance.PRAISE })).toBe('praise')
    expect(group({}, XSignalKind.PRAISE)).toBe('praise')
    expect(group({}, XSignalKind.COMPLAINT, XSignalOrigin.REPLY)).toBe('only_mentions')
  })
})
