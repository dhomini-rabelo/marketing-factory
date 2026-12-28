import { act } from '@testing-library/react'

export function holdSecondReply(reply: { status?: number; body?: unknown }) {
  let calls = 0
  let release = () => {}
  const released = new Promise<void>((resolve) => {
    release = resolve
  })
  return {
    release: () => release(),
    handler: async () => {
      calls += 1
      if (calls > 1) await released
      return reply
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
