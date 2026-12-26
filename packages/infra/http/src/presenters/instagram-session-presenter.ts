import type { InstagramSession } from '@domain/competitor-analysis'

export type InstagramSessionHttp = Pick<
  InstagramSession,
  'step' | 'number' | 'notice' | 'missing' | 'notMeasured' | 'recordCount'
> & {
  readAt: string
  latestReadAt: string
}

export class InstagramSessionPresenter {
  static toHttp(session: InstagramSession): InstagramSessionHttp {
    return {
      step: session.step,
      number: session.number,
      readAt: session.readAt.toISOString(),
      latestReadAt: session.latestReadAt.toISOString(),
      notice: session.notice,
      missing: session.missing,
      notMeasured: session.notMeasured,
      recordCount: session.recordCount,
    }
  }
}
