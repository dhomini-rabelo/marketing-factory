import type { InstagramExternalPage } from '@domain/competitor-analysis'

export type InstagramExternalPageHttp = Pick<
  InstagramExternalPage,
  'url' | 'kind' | 'publisher' | 'unavailableReason' | 'facts' | 'notMeasured'
> & {
  readAt: string
}

export class InstagramExternalPagePresenter {
  static toHttp(page: InstagramExternalPage): InstagramExternalPageHttp {
    return {
      url: page.url,
      readAt: page.readAt.toISOString(),
      kind: page.kind,
      publisher: page.publisher,
      unavailableReason: page.unavailableReason,
      facts: page.facts,
      notMeasured: page.notMeasured,
    }
  }
}
