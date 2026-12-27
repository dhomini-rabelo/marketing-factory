import type { InstagramResolvedAnswer } from '@domain/competitor-analysis'

type ResolvedSources = InstagramResolvedAnswer['sources']

export type InstagramAnswerHttp = Omit<InstagramResolvedAnswer, 'updatedAt' | 'sources'> & {
  updatedAt: string
  sources: Omit<ResolvedSources, 'facts' | 'profiles'> & {
    facts: (Omit<ResolvedSources['facts'][number], 'readAt'> & {
      readAt: string
    })[]
    profiles: (Omit<ResolvedSources['profiles'][number], 'followersReadAt'> & {
      followersReadAt: string
    })[]
  }
}

export class InstagramAnswerPresenter {
  static toHttp(answer: InstagramResolvedAnswer): InstagramAnswerHttp {
    return {
      ...answer,
      updatedAt: answer.updatedAt.toISOString(),
      sources: {
        ...answer.sources,
        facts: answer.sources.facts.map((fact) => ({
          ...fact,
          readAt: fact.readAt.toISOString(),
        })),
        profiles: answer.sources.profiles.map((profile) => ({
          ...profile,
          followersReadAt: profile.followersReadAt.toISOString(),
        })),
      },
    }
  }
}
