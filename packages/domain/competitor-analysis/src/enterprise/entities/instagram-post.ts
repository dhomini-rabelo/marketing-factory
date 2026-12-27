import { ID } from "@domain/base";
import type { InstagramFormat } from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import type { InstagramLanguage } from "@domain/competitor-analysis/enterprise/entities/instagram-profile";
import type { InstagramTopic } from "@domain/competitor-analysis/enterprise/entities/instagram-topic";

export enum InstagramAccountType {
  BRAND = "brand",
  CREATOR = "creator",
  COMPANY = "company",
}

export enum InstagramPublishedAtSource {
  LINK_CODE = "link-code",
  POST_PAGE = "post-page",
}

export enum InstagramTopicOrigin {
  HASHTAG = "hashtag",
  VIDEO_TAB = "video-tab",
  TAGGED = "tagged",
  WEB_SEARCH = "web-search",
}

export enum InstagramTimesNormalMark {
  RECENT = "recent",
  PINNED = "pinned",
}

export enum InstagramTimesNormalReason {
  VIDEO_TAB_NOT_READ = "video-tab-not-read",
  NOT_IN_VIDEO_TAB = "not-in-video-tab",
  VIDEO_TAB_VIEWS_NOT_MEASURED = "video-tab-views-not-measured",
  FEWER_THAN_FIVE_OTHER_VIDEOS = "fewer-than-5-other-videos",
  NORMAL_IS_ZERO = "normal-is-zero",
  VIEWS_DIVERGE = "views-diverge",
}

export enum InstagramViewsPerFollowerReason {
  PUBLIC_PAGE_VIEWS_NOT_MEASURED = "public-page-views-not-measured",
  FOLLOWERS_NOT_MEASURED = "followers-not-measured",
  FOLLOWERS_IS_ZERO = "followers-is-zero",
}

export enum InstagramTone {
  HUMOR = "humor",
  DIDACTIC = "didactic",
  COMMERCIAL = "commercial",
  INSPIRING = "inspiring",
  OTHER = "other",
}

export enum InstagramVideoKind {
  SKIT = "skit",
  TUTORIAL = "tutorial",
  DEMO = "demo",
  TESTIMONIAL = "testimonial",
  TALKING_HEAD = "talking-head",
  COMPARISON = "comparison",
  LIST = "list",
  OTHER = "other",
}

export interface InstagramSpeechSegment {
  startSeconds: number;
  endSeconds: number;
  text: string;
}

export interface InstagramPostFacts {
  followers: number | null;
  publicPageViews: number | null;
  likes: number | null;
  comments: number | null;
  durationSeconds: number | null;
  firstSentence: string | null;
  caption: string | null;
  captionHashtags: string[] | null;
  mentionedBrands: string[] | null;
  screenText: string | null;
  whatHappens: string | null;
  ending: string | null;
  speechLanguage: string | null;
  speech: InstagramSpeechSegment[] | null;
  asksForWordComment: boolean | null;
}

export interface InstagramClaudeReading {
  openingType: string | null;
  opening: string | null;
  structure: string | null;
  whyItWorked: string | null;
  comparedWith: string | null;
  tone: InstagramTone | null;
  usesHumor: boolean | null;
  videoKind: InstagramVideoKind | null;
}

export interface InstagramPost {
  collectionId: ID;
  code: string;
  link: string;
  account: string | null;
  accountType: InstagramAccountType | null;
  language: InstagramLanguage | null;
  publishedAt: Date;
  publishedAtSource: InstagramPublishedAtSource;
  format: InstagramFormat;
  readAt: Date;
  unavailableSince: Date | null;
  facts: InstagramPostFacts;
  claudeReading: InstagramClaudeReading;
  followersReadAt: Date | null;
  publicPageViewsReadAt: Date | null;
  likesReadAt: Date | null;
  commentsReadAt: Date | null;
  notMeasured: Record<string, string>;
}

export interface InstagramPostTopic {
  collectionId: ID;
  code: string;
  topic: InstagramTopic;
  confirmed: boolean;
  reason: string;
  origin: InstagramTopicOrigin;
  source: string;
}
