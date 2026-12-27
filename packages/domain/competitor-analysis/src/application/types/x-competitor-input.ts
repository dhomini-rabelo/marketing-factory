import type { XInput } from '@domain/competitor-analysis/application/types/x-input'
import type {
  XCompetitorDocument,
  XStage,
} from '@domain/competitor-analysis/enterprise/entities/x-competitor-data'

type Optional<Value, Keys extends keyof Value> = Omit<Value, Keys> & {
  [Key in Keys]?: Value[Key] | null
}

type Document = XInput<XCompetitorDocument>
type Post = Document['posts'][number]
type Mention = Document['mentions'][number]
type Representative = Document['representatives'][number]
type RepresentativePost = Representative['posts'][number]
type MentionSearch = Document['mentionSearches'][number]
type BrandReplySearch = NonNullable<Document['brandReplySearch']>

type PostInput = Omit<Optional<Post, 'isReply'>, 'replyTo'> & {
  replyTo?: Optional<NonNullable<Post['replyTo']>, 'text' | 'textPt' | 'publishedAt'> | null
}

type MentionInput = Omit<
  Optional<Mention, 'eventId'>,
  'speaker' | 'switch' | 'brandResponse'
> & {
  speaker?: Optional<NonNullable<Mention['speaker']>, 'evidence'> | null
  switch?: Optional<NonNullable<Mention['switch']>, 'to' | 'reason'> | null
  brandResponse?: Optional<
    NonNullable<Mention['brandResponse']>,
    'by' | 'date' | 'url' | 'text' | 'textPt'
  > | null
}

type RepresentativePostInput = Optional<
  RepresentativePost,
  | 'source'
  | 'about'
  | 'textPt'
  | 'theme'
  | 'opening'
  | 'language'
  | 'isThread'
  | 'video'
  | 'opened'
  | 'repliesRead'
  | 'whyItWorked'
>

type RepresentativeInput = Omit<Optional<Representative, 'roleType' | 'reading'>, 'posts'> & {
  posts: RepresentativePostInput[]
}

type MentionSearchInput = Optional<
  MentionSearch,
  'purpose' | 'start' | 'end' | 'reachedLimit' | 'outcome'
>

export type XCompetitorInput = Omit<
  Document,
  | 'stages'
  | 'posts'
  | 'signals'
  | 'mentions'
  | 'mentionSearches'
  | 'brandReplySearch'
  | 'events'
  | 'summary'
  | 'representatives'
> & {
  stages: Optional<Document['stages'], XStage.REPUTATION>
  posts: PostInput[]
  signals: Optional<Document['signals'][number], 'itemUrl'>[]
  mentions: MentionInput[]
  mentionSearches: MentionSearchInput[]
  brandReplySearch?: Optional<BrandReplySearch, 'start' | 'end' | 'reachedLimit' | 'outcome'> | null
  events?: Document['events'] | null
  summary: Optional<Document['summary'][number], 'useForUs'>[]
  representatives: RepresentativeInput[]
}
