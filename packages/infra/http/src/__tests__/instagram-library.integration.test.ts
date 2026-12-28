import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { makePostCode } from "@domain/competitor-analysis/application/__tests__/utils/make-post-code";
import type { ErrorBody } from "@infra/http/middlewares/error-handler";
import {
  createTestApp,
  TestApp,
} from "@infra/http/__tests__/utils/create-test-app";
import {
  INSTAGRAM_COMPETITOR_HANDLE,
  makeCompetitorProfileRecord,
  makeFullPost,
  makeLinkRecord,
  makePostTopic,
  makeSessionBlock,
  openInstagramTarget,
  readLibrary,
  readPost,
  readProgress,
  resetInstagramData,
  sendPost,
  sendSessionBlock,
} from "@infra/http/__tests__/utils/instagram-client";

const FIRST_CODE = "DgFw8w-xrJD";
const REAL_CODE = "DY5X72kxE-4";
const ACCOUNT = "mpaige13";
const PUBLIC_PAGE_VIEWS = 4_000_000;
const REREAD_PUBLIC_PAGE_VIEWS = 5_000_000;
const DIVERGENT_PUBLIC_PAGE_VIEWS = 3949;
const VIDEO_TAB_VIEWS = 34_100_000;
const NORMAL_VIEWS = 5065;
const TAB_READ_AT = "2026-12-26T11:00:00.000Z";
const LATER_READ = "2026-12-27T10:00:00.000Z";

const videoTab = [
  { code: makePostCode("2026-12-01T12:00:00Z"), videoTabViews: 3000 },
  { code: makePostCode("2026-11-01T12:00:00Z"), videoTabViews: 4000 },
  { code: makePostCode("2026-08-01T12:00:00Z"), videoTabViews: NORMAL_VIEWS },
  { code: REAL_CODE, videoTabViews: VIDEO_TAB_VIEWS },
  { code: makePostCode("2026-05-01T12:00:00Z"), videoTabViews: 6000 },
  { code: makePostCode("2026-04-01T12:00:00Z"), videoTabViews: 9000 },
];

describe("instagram library routes", () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp();
  });

  afterAll(async () => {
    await app.dispose();
  });

  beforeEach(() => {
    resetInstagramData(app);
  });

  it("counts a post with two topics once and counts the discarded one", async () => {
    const target = await openInstagramTarget(app);

    await sendPost(
      target,
      FIRST_CODE,
      makeFullPost(FIRST_CODE, {
        topics: [
          makePostTopic(),
          makePostTopic({ topic: "transcription" }),
          makePostTopic({
            topic: "sales",
            confirmed: false,
            reason: "does not mention sales",
          }),
        ],
      }),
    );
    const refused = makeFullPost(REAL_CODE, {
      topics: [
        makePostTopic({ confirmed: false, reason: "about another subject" }),
      ],
    });

    await sendPost(target, REAL_CODE, {
      ...refused,
      facts: {
        ...refused.facts,
        speech: [{ startSeconds: 0, endSeconds: 2, text: "Invented line" }],
      },
    });
    const library = await readLibrary(target);
    const progress = await readProgress(target);

    expect(library.status).toBe(200);
    expect(library.body.collectionId).toBe(target.collectionId);
    expect(library.body.totalPosts).toBe(1);
    expect(
      library.body.posts.map(({ code, topics }) => ({ code, topics })),
    ).toEqual([
      { code: FIRST_CODE, topics: ["ai-meeting-notes", "transcription"] },
    ]);
    expect(library.body.postsWithoutConfirmedTopic).toEqual([
      expect.objectContaining({
        code: REAL_CODE,
        link: refused.link,
        topics: [],
        topicChecks: [
          { topic: refused.topics[0].topic, reason: "about another subject" },
        ],
      }),
    ]);
    expect(
      library.body.postsWithoutConfirmedTopic[0].facts,
    ).not.toHaveProperty("speech");
    expect(JSON.stringify(library.body)).not.toContain("Invented line");
    expect(library.body.topicOrder).toHaveLength(24);
    expect(library.body.topics.map(({ topic }) => topic)).toEqual(
      library.body.topicOrder,
    );
    expect(
      library.body.topics.filter(
        ({ posts, discarded }) => posts + discarded > 0,
      ),
    ).toEqual([
      expect.objectContaining({
        topic: "ai-meeting-notes",
        posts: 1,
        discarded: 1,
        discardedAfterWatching: 1,
      }),
      expect.objectContaining({
        topic: "transcription",
        posts: 1,
        discarded: 0,
        discardedAfterWatching: 0,
      }),
    ]);
    expect(progress.body.posts).toMatchObject({ total: 1, discarded: 1 });
  });

  it("brings the speech in the post detail and leaves it out of the library", async () => {
    const target = await openInstagramTarget(app);
    const profile = await makeCompetitorProfileRecord(target);
    const post = makeFullPost(FIRST_CODE, {
      account: INSTAGRAM_COMPETITOR_HANDLE,
    });
    const speech = [
      { startSeconds: 0, endSeconds: 2, text: "Stop taking notes" },
    ];

    await sendSessionBlock(target, makeSessionBlock(1, { records: [profile] }));
    await sendPost(target, FIRST_CODE, {
      ...post,
      facts: { ...post.facts, speech },
    });
    const library = await readLibrary(target);
    const detail = await readPost(target, FIRST_CODE);

    expect(library.body.posts[0].facts).not.toHaveProperty("speech");
    expect(detail.body.facts.speech).toEqual(speech);
    expect(detail.body.topics).toEqual(post.topics);
  });

  it("keeps what was read of a post that no longer opens, apart from the reading of it", async () => {
    const target = await openInstagramTarget(app);
    const post = makeFullPost(FIRST_CODE);

    await sendPost(target, FIRST_CODE, post);
    const unavailable = await sendPost(target, FIRST_CODE, {
      link: post.link,
      readAt: LATER_READ,
      publishedAt: post.publishedAt,
      publishedAtSource: post.publishedAtSource,
      format: post.format,
      unavailableSince: LATER_READ,
    });
    const detail = await readPost(target, FIRST_CODE);
    const library = await readLibrary(target);

    expect(unavailable.status).toBe(200);
    expect(detail.body.unavailableSince).toBe(LATER_READ);
    expect(detail.body.readAt).toBe(post.readAt);
    expect(detail.body.facts).toMatchObject({
      caption: post.facts.caption,
      whatHappens: post.facts.whatHappens,
    });
    expect(detail.body.publicPageViews.value).toBe(post.facts.publicPageViews);
    expect(detail.body.claudeReading).toEqual(post.claudeReading);
    expect(detail.body.facts).not.toHaveProperty("whyItWorked");
    expect(library.body.posts.map(({ code }) => code)).toEqual([FIRST_CODE]);
  });

  it("returns the public page and the video tab numbers apart, each with its date", async () => {
    const target = await openInstagramTarget(app);
    const post = makeFullPost(REAL_CODE, { account: ACCOUNT });
    const facts = {
      ...post.facts,
      followers: 56700,
      publicPageViews: PUBLIC_PAGE_VIEWS,
    };
    const records = videoTab.map(({ code, videoTabViews }, index) =>
      makeLinkRecord(code, {
        origin: "video-tab",
        source: ACCOUNT,
        position: index + 1,
        videoTabViews,
      }),
    );
    const tabViews = {
      value: VIDEO_TAB_VIEWS,
      readAt: TAB_READ_AT,
      handle: ACCOUNT,
      reason: null,
    };
    const timesNormal = VIDEO_TAB_VIEWS / NORMAL_VIEWS;

    await sendSessionBlock(target, makeSessionBlock(1, { records }));
    await sendPost(target, REAL_CODE, { ...post, facts });
    const library = await readLibrary(target);
    const detail = await readPost(target, REAL_CODE);
    await sendPost(target, REAL_CODE, {
      ...post,
      readAt: LATER_READ,
      facts: { ...facts, publicPageViews: REREAD_PUBLIC_PAGE_VIEWS },
    });
    const reread = await readPost(target, REAL_CODE);

    const expected = {
      publicPageViews: {
        value: PUBLIC_PAGE_VIEWS,
        readAt: post.readAt,
        reason: null,
      },
      followers: {
        value: 56700,
        readAt: post.readAt,
        source: post.link,
        reason: null,
      },
      videoTabViews: tabViews,
      viewsPerFollower: PUBLIC_PAGE_VIEWS / 56700,
      timesNormal,
    };
    expect(library.body.posts[0]).toMatchObject(expected);
    expect(library.body.posts[0].facts).toMatchObject({
      likesReadAt: post.readAt,
      commentsReadAt: post.readAt,
    });
    expect(detail.body).toMatchObject(expected);
    expect(reread.body.publicPageViews).toEqual({
      value: REREAD_PUBLIC_PAGE_VIEWS,
      readAt: LATER_READ,
      reason: null,
    });
    expect(reread.body.videoTabViews).toEqual(tabViews);
    expect(reread.body.timesNormal).toBe(timesNormal);
  });

  it("leaves a post whose two view numbers diverge out of the comparisons", async () => {
    const target = await openInstagramTarget(app);
    const posts = [10, 20, 30, 40, 50, DIVERGENT_PUBLIC_PAGE_VIEWS].map(
      (publicPageViews, index) => ({
        code: makePostCode(`2026-0${index + 1}-01T12:00:00Z`),
        publicPageViews,
      }),
    );
    const divergent = posts[5];
    const records = [
      makeLinkRecord(divergent.code, {
        origin: "video-tab",
        source: ACCOUNT,
        position: 1,
        videoTabViews: VIDEO_TAB_VIEWS,
      }),
    ];

    await sendSessionBlock(target, makeSessionBlock(1, { records }));

    for (const { code, publicPageViews } of posts) {
      const post = makeFullPost(code, { account: ACCOUNT });

      await sendPost(target, code, {
        ...post,
        facts: { ...post.facts, publicPageViews },
      });
    }

    const library = await readLibrary(target);
    const detail = await readPost(target, divergent.code);
    const expected = { timesNormal: null, timesNormalReason: "views-diverge" };

    expect(detail.body).toMatchObject(expected);
    expect(
      library.body.posts.find(({ code }) => code === divergent.code),
    ).toMatchObject(expected);
    expect(
      library.body.topics.find(({ topic }) => topic === "ai-meeting-notes"),
    ).toMatchObject({
      posts: 6,
      typicalViews: 30,
    });
  });

  it("marks a video that is older than the next one of the tab as pinned", async () => {
    const target = await openInstagramTarget(app);
    const records = [REAL_CODE, videoTab[0].code].map((code, index) =>
      makeLinkRecord(code, {
        origin: "video-tab",
        source: ACCOUNT,
        position: index + 1,
        videoTabViews: VIDEO_TAB_VIEWS,
      }),
    );

    await sendSessionBlock(target, makeSessionBlock(1, { records }));
    await sendPost(
      target,
      REAL_CODE,
      makeFullPost(REAL_CODE, { account: ACCOUNT }),
    );
    const library = await readLibrary(target);
    const detail = await readPost(target, REAL_CODE);

    expect(library.body.posts[0].timesNormalMark).toBe("pinned");
    expect(detail.body.timesNormalMark).toBe("pinned");
  });

  it("answers not found for a post that was not saved", async () => {
    const target = await openInstagramTarget(app);

    const missing = await readPost<ErrorBody>(target, FIRST_CODE);

    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe("INSTAGRAM_POST_NOT_FOUND");
  });
});
