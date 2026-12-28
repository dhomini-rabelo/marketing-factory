import { act } from '@testing-library/react'

type HeldReply = { status?: number; body?: unknown }

export function holdSecondReply(reply: HeldReply, nextReply: HeldReply = reply) {
  let calls = 0
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  return {
    release: () => release(),
    handler: async () => {
      calls += 1
      if (calls === 1) return reply
      await released
      return nextReply
    },
  }
}

export const letQueriesRender = () => new Promise((resolve) => setTimeout(resolve, 20))

export async function regainWindowFocus() {
  await act(async () => {
    window.dispatchEvent(new Event('visibilitychange'))
    await letQueriesRender()
  })
}
