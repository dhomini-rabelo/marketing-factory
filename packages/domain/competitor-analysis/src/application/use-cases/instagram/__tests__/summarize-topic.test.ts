import { describe, expect, it } from "vitest";
import { makeInstagramHashtag } from "@domain/competitor-analysis/application/__tests__/factories/instagram-hashtag";
import { makeInstagramLink } from "@domain/competitor-analysis/application/__tests__/factories/instagram-link";
import {
  makeInstagramPost,
  makeInstagramPostTopic,
} from "@domain/competitor-analysis/application/__tests__/factories/instagram-post";
import { makeInstagramProfile } from "@domain/competitor-analysis/application/__tests__/factories/instagram-profile";
import type { InstagramPostState } from "@domain/competitor-analysis/application/repositories/instagram-post";
import { summarizeTopic } from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/summarize-topic";
import {
  InstagramLink,
  InstagramLinkOrigin,
} from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import {
  InstagramPost,
  InstagramPostTopic,
  InstagramTopicOrigin,
} from "@domain/competitor-analysis/enterprise/entities/instagram-post";
import { InstagramLanguage } from "@domain/competitor-analysis/enterprise/entities/instagram-profile";
import {
  InstagramTopic,
  InstagramTypicalViewsReason,
} from "@domain/competitor-analysis/enterprise/entities/instagram-topic";

const TOPIC = InstagramTopic.AI_MEETING_NOTES;
const OTHER_TOPIC = InstagramTopic.SALES;

const HASHTAGS = [
  makeInstagramHashtag({
    tag: "meetingnotes",
    language: InstagramLanguage.ENGLISH,
  }),
  makeInstagramHashtag({
    tag: "atadereuniao",
    language: InstagramLanguage.PORTUGUESE,
  }),
  makeInstagramHashtag({ tag: "meetings", language: InstagramLanguage.OTHER }),
  makeInstagramHashtag({ tag: "notes", language: null }),
];
const PROFILES = [
  makeInstagramProfile({
    handle: "tldv.io",
    language: InstagramLanguage.ENGLISH,
  }),
  makeInstagramProfile({
    handle: "criadora",
    language: InstagramLanguage.PORTUGUESE,
  }),
];

function state(
  post: Partial<InstagramPost> = {},
  topics: Partial<InstagramPostTopic>[] = [{}],
): InstagramPostState {
  const saved = makeInstagramPost(post);

  return {
    post: saved,
    topics: topics.map((topic) =>
      makeInstagramPostTopic({ code: saved.code, topic: TOPIC, ...topic }),
    ),
  };
}

function viewed(publicPageViews: number | null): InstagramPostState {
  return state({ facts: { ...makeInstagramPost().facts, publicPageViews } });
}

function summarize(
  posts: InstagramPostState[],
  topic = TOPIC,
  links: InstagramLink[] = [],
) {
  return summarizeTopic({
    topic,
    posts,
    hashtags: HASHTAGS,
    profiles: PROFILES,
    links,
  });
}

function videoTabLink(
  { post }: InstagramPostState,
  videoTabViews: number,
): InstagramLink {
  return makeInstagramLink({
    code: post.code,
    origin: InstagramLinkOrigin.VIDEO_TAB,
    source: "mpaige13",
    videoTabViews,
  });
}

describe("summarizeTopic", () => {
  it("gives no typical result under 5 posts and still tells what was checked in each language", () => {
    const posts = [
      state({ language: InstagramLanguage.ENGLISH }),
      state({ language: InstagramLanguage.ENGLISH }),
      state({}, [{ confirmed: false, source: "atadereuniao" }]),
      state({}, [{ confirmed: false, source: "atadereuniao" }]),
    ];

    expect(summarize(posts)).toMatchObject({
      posts: 2,
      byLanguage: { pt: 0, en: 2 },
      checkedByLanguage: { pt: 2, en: 2 },
      discarded: 2,
      typicalViews: null,
      typicalViewsReason: InstagramTypicalViewsReason.FEWER_THAN_FIVE_POSTS,
    });
  });

  it("gives no typical result when fewer than 5 posts have public page views", () => {
    const posts = [10, 20, 30, 40, null].map(viewed);

    expect(summarize(posts)).toMatchObject({
      posts: 5,
      typicalViews: null,
      typicalViewsReason:
        InstagramTypicalViewsReason.FEWER_THAN_FIVE_MEASURED_POSTS,
    });
  });

  it.each([
    [[50, 10, 954000, 20, 30, null], 30],
    [[50, 10, 954000, 20, 30, 40], 35],
  ])(
    "uses the middle of the measured public page views of %j",
    (views, typicalViews) => {
      expect(summarize(views.map(viewed))).toMatchObject({
        typicalViews,
        typicalViewsReason: null,
      });
    },
  );

  it("leaves a post whose two view numbers diverge out of the typical result", () => {
    const posts = [10, 20, 30, 40, 50, 1000].map(viewed);
    const links = [videoTabLink(posts[5], 10_001), videoTabLink(posts[0], 100)];

    expect(summarize(posts, TOPIC, links)).toMatchObject({
      posts: 6,
      typicalViews: 30,
      typicalViewsReason: null,
    });
  });

  it("counts the minimum of 5 measured posts after leaving the divergent ones out", () => {
    const posts = [10, 20, 30, 40, 50].map(viewed);
    const links = [videoTabLink(posts[4], 1_000_000)];

    expect(summarize(posts, TOPIC, links)).toMatchObject({
      posts: 5,
      typicalViews: null,
      typicalViewsReason:
        InstagramTypicalViewsReason.FEWER_THAN_FIVE_MEASURED_POSTS,
    });
  });

  it("tells how many of the discarded posts had the video watched", () => {
    const unwatched = { ...makeInstagramPost().claudeReading, opening: null };
    const posts = [
      state({}, [{ confirmed: false }]),
      state({ claudeReading: unwatched }, [{ confirmed: false }]),
      state({}, [{ confirmed: false }, { topic: OTHER_TOPIC }]),
      state(),
    ];

    expect(summarize(posts)).toMatchObject({
      discarded: 2,
      discardedAfterWatching: 1,
    });
  });

  it("takes the checked language from the hashtag or the account that was searched", () => {
    const searches: Partial<InstagramPostTopic>[] = [
      { origin: InstagramTopicOrigin.HASHTAG, source: "meetingnotes" },
      { origin: InstagramTopicOrigin.VIDEO_TAB, source: "criadora" },
      { origin: InstagramTopicOrigin.TAGGED, source: "tldv.io" },
      { origin: InstagramTopicOrigin.HASHTAG, source: "meetings" },
      { origin: InstagramTopicOrigin.HASHTAG, source: "notes" },
      {
        origin: InstagramTopicOrigin.WEB_SEARCH,
        source: "https://example.com/list",
      },
    ];
    const posts = searches.map((search) => state({ language: null }, [search]));

    expect(summarize(posts)).toMatchObject({
      posts: 6,
      byLanguage: { pt: 0, en: 0 },
      checkedByLanguage: { pt: 1, en: 2 },
    });
  });

  it("counts a post in each confirmed topic and discards only one without any", () => {
    const posts = [
      state({ account: "criadora" }, [{}, { topic: OTHER_TOPIC }]),
      state({ account: "criadora" }),
      state({ account: null }),
      state({}, [{ confirmed: false }, { topic: OTHER_TOPIC }]),
      state({}, [
        { confirmed: false },
        { topic: OTHER_TOPIC, confirmed: false },
      ]),
    ];

    expect(summarize(posts)).toMatchObject({
      posts: 3,
      accounts: 1,
      discarded: 1,
    });
    expect(summarize(posts, OTHER_TOPIC)).toMatchObject({
      posts: 2,
      accounts: 2,
      discarded: 1,
    });
  });

  it("returns a topic without posts", () => {
    expect(summarize([], OTHER_TOPIC)).toEqual({
      topic: OTHER_TOPIC,
      posts: 0,
      accounts: 0,
      byLanguage: { pt: 0, en: 0 },
      checkedByLanguage: { pt: 0, en: 0 },
      discarded: 0,
      discardedAfterWatching: 0,
      typicalViews: null,
      typicalViewsReason: InstagramTypicalViewsReason.FEWER_THAN_FIVE_POSTS,
    });
  });
});
