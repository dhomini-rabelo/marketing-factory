import { describe, expect, it } from "vitest";
import { makeInstagramLink } from "@domain/competitor-analysis/application/__tests__/factories/instagram-link";
import { makeInstagramPost } from "@domain/competitor-analysis/application/__tests__/factories/instagram-post";
import { makePostCode } from "@domain/competitor-analysis/application/__tests__/utils/make-post-code";
import { calculatePostMetrics } from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/calculate-post-metrics";
import {
  InstagramLink,
  InstagramLinkOrigin,
} from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import {
  InstagramPost,
  InstagramPostFacts,
  InstagramTimesNormalMark,
  InstagramTimesNormalReason,
  InstagramViewsPerFollowerReason,
} from "@domain/competitor-analysis/enterprise/entities/instagram-post";

const ACCOUNT = "mpaige13";
const REAL_CODE = "DY5X72kxE-4";
const REAL_PUBLIC_PAGE_VIEWS = 3949;
const REAL_VIDEO_TAB_VIEWS = 34_100_000;
const PUBLIC_PAGE_VIEWS = 4_000_000;
const FOLLOWERS = 56700;
const NORMAL_VIEWS = 5065;
const TAB_READ_AT = new Date("2026-12-26T15:33:38-03:00");

const EARLIER_VIDEOS = [
  video("2026-12-01T12:00:00Z", 3000),
  video("2026-11-01T12:00:00Z", 4000),
  video("2026-08-01T12:00:00Z", NORMAL_VIEWS),
];
const LATER_VIDEOS = [
  video("2026-05-01T12:00:00Z", 6000),
  video("2026-04-01T12:00:00Z", 9000),
];
const REAL_VIDEO = { code: REAL_CODE, videoTabViews: REAL_VIDEO_TAB_VIEWS };
const TAB = [...EARLIER_VIDEOS, REAL_VIDEO, ...LATER_VIDEOS];

function video(publishedAt: string, videoTabViews: number | null) {
  return { code: makePostCode(publishedAt), videoTabViews };
}

function tab(
  videos: Partial<InstagramLink>[],
  account = ACCOUNT,
): InstagramLink[] {
  return videos.map((entry, index) =>
    makeInstagramLink({
      origin: InstagramLinkOrigin.VIDEO_TAB,
      source: account,
      position: index + 1,
      readAt: TAB_READ_AT,
      ...entry,
    }),
  );
}

function post(
  facts: Partial<InstagramPostFacts> = {},
  code = REAL_CODE,
): InstagramPost {
  return makeInstagramPost({
    code,
    account: ACCOUNT,
    facts: {
      ...makeInstagramPost().facts,
      followers: FOLLOWERS,
      publicPageViews: PUBLIC_PAGE_VIEWS,
      ...facts,
    },
  });
}

function calculate(
  links: InstagramLink[],
  target = post(),
  others: InstagramPost[] = [],
) {
  return calculatePostMetrics({
    post: target,
    posts: [target, ...others],
    links,
  });
}

describe("calculatePostMetrics", () => {
  it("calculates views per follower from the public page and times normal from the video tab", () => {
    const metrics = calculate(tab(TAB));

    expect(metrics.viewsPerFollower).toBeCloseTo(PUBLIC_PAGE_VIEWS / FOLLOWERS);
    expect(metrics.viewsPerFollowerReason).toBeNull();
    expect(metrics.timesNormal).toBeCloseTo(
      REAL_VIDEO_TAB_VIEWS / NORMAL_VIEWS,
    );
    expect(metrics.timesNormalReason).toBeNull();
    expect(metrics.timesNormalMark).toBeNull();
  });

  it("reads the tab in the order of the positions, not of the links received", () => {
    const metrics = calculate(tab(TAB).reverse());

    expect(metrics.timesNormal).toBeCloseTo(
      REAL_VIDEO_TAB_VIEWS / NORMAL_VIEWS,
    );
    expect(metrics.timesNormalMark).toBeNull();
  });

  it("keeps times normal when only the public page number changes", () => {
    const links = tab(TAB);

    const before = calculate(links);
    const after = calculate(
      links,
      post({ publicPageViews: REAL_VIDEO_TAB_VIEWS }),
    );

    expect(after.timesNormal).toBe(before.timesNormal);
    expect(after.viewsPerFollower).not.toBe(before.viewsPerFollower);
  });

  it.each([
    [
      { publicPageViews: null },
      InstagramViewsPerFollowerReason.PUBLIC_PAGE_VIEWS_NOT_MEASURED,
    ],
    [
      { followers: null },
      InstagramViewsPerFollowerReason.FOLLOWERS_NOT_MEASURED,
    ],
    [
      { publicPageViews: null, followers: null },
      InstagramViewsPerFollowerReason.PUBLIC_PAGE_VIEWS_NOT_MEASURED,
    ],
    [{ followers: 0 }, InstagramViewsPerFollowerReason.FOLLOWERS_IS_ZERO],
  ])("explains why views per follower is missing with %o", (facts, reason) => {
    const metrics = calculate(tab(TAB), post(facts));

    expect(metrics.viewsPerFollower).toBeNull();
    expect(metrics.viewsPerFollowerReason).toBe(reason);
    expect(metrics.timesNormal).not.toBeNull();
  });

  it.each([
    [
      "only another account tab was read",
      tab(TAB, "another"),
      "VIDEO_TAB_NOT_READ",
    ],
    ["the video is not in the tab", tab(EARLIER_VIDEOS), "NOT_IN_VIDEO_TAB"],
    [
      "the tab did not show its views",
      tab([
        ...EARLIER_VIDEOS,
        { ...REAL_VIDEO, videoTabViews: null },
        ...LATER_VIDEOS,
      ]),
      "VIDEO_TAB_VIEWS_NOT_MEASURED",
    ],
    [
      "there are only four other videos",
      tab([...EARLIER_VIDEOS, REAL_VIDEO, LATER_VIDEOS[0]]),
      "FEWER_THAN_FIVE_OTHER_VIDEOS",
    ],
    [
      "the other videos have no views",
      tab(
        TAB.map((entry) =>
          entry === REAL_VIDEO ? entry : { ...entry, videoTabViews: 0 },
        ),
      ),
      "NORMAL_IS_ZERO",
    ],
  ] as const)("does not use the public number when %s", (_, links, reason) => {
    const metrics = calculate(links);

    expect(metrics.timesNormal).toBeNull();
    expect(metrics.timesNormalReason).toBe(InstagramTimesNormalReason[reason]);
    expect(metrics.viewsPerFollower).not.toBeNull();
  });

  it.each([
    [
      "published less than 7 days before the tab reading",
      [video("2026-12-22T12:00:00Z", 1e9)],
      [],
    ],
    ["without views in the tab", [], [video("2026-03-01T12:00:00Z", null)]],
    [
      "older than the next one in the list",
      [video("2025-01-01T12:00:00Z", 1e9)],
      [],
    ],
  ])("leaves out of the normal a video %s", (_, first, last) => {
    const metrics = calculate(tab([...first, ...TAB, ...last]));

    expect(metrics.timesNormal).toBeCloseTo(
      REAL_VIDEO_TAB_VIEWS / NORMAL_VIEWS,
    );
  });

  it("leaves out of the normal a video whose saved post belongs to another account", () => {
    const shared = video("2026-03-01T12:00:00Z", 1e9);
    const sharedPost = makeInstagramPost({
      code: shared.code,
      account: "another",
    });

    const metrics = calculate(tab([...TAB, shared]), post(), [sharedPost]);

    expect(metrics.timesNormal).toBeCloseTo(
      REAL_VIDEO_TAB_VIEWS / NORMAL_VIEWS,
    );
  });

  it.each([ACCOUNT, null])(
    "counts in the normal a saved video of account %s",
    (account) => {
      const saved = video("2026-03-01T12:00:00Z", 1e9);
      const savedPost = makeInstagramPost({ code: saved.code, account });

      const metrics = calculate(tab([...TAB, saved]), post(), [savedPost]);

      expect(metrics.timesNormal).toBeCloseTo(
        REAL_VIDEO_TAB_VIEWS / ((NORMAL_VIEWS + 6000) / 2),
      );
    },
  );

  it("counts in the normal a video published exactly 7 days before the tab reading", () => {
    const weekOld = video("2026-12-19T18:33:38Z", 1e9);

    const metrics = calculate(tab([weekOld, ...TAB]));

    expect(metrics.timesNormal).toBeCloseTo(
      REAL_VIDEO_TAB_VIEWS / ((NORMAL_VIEWS + 6000) / 2),
    );
  });

  it.each([
    [
      "recent",
      "2026-12-22T12:00:00Z",
      "first",
      InstagramTimesNormalMark.RECENT,
    ],
    [
      "pinned",
      "2026-01-01T12:00:00Z",
      "first",
      InstagramTimesNormalMark.PINNED,
    ],
    [
      "both recent and pinned",
      "2026-12-22T12:00:00Z",
      "before",
      InstagramTimesNormalMark.RECENT,
    ],
    ["neither", "2026-03-01T12:00:00Z", "last", null],
  ])(
    "marks a video that is %s and still compares it",
    (_, publishedAt, place, mark) => {
      const target = video(publishedAt, 10_130);
      const newer = video("2026-12-23T12:00:00Z", null);
      const places: Record<string, Partial<InstagramLink>[]> = {
        first: [target, ...EARLIER_VIDEOS, ...LATER_VIDEOS],
        before: [target, newer, ...EARLIER_VIDEOS, ...LATER_VIDEOS],
        last: [...EARLIER_VIDEOS, ...LATER_VIDEOS, target],
      };

      const metrics = calculate(
        tab(places[place]),
        post({ publicPageViews: 10_130 }, target.code),
      );

      expect(metrics.timesNormalMark).toBe(mark);
      expect(metrics.timesNormal).toBeCloseTo(2);
    },
  );

  it.each([
    [100_000, 10_000],
    [1000, 10_000],
    [null, REAL_VIDEO_TAB_VIEWS],
    [0, REAL_VIDEO_TAB_VIEWS],
  ])(
    "compares a video with %s public page views and %s in the tab",
    (publicPageViews, views) => {
      const links = tab([
        ...EARLIER_VIDEOS,
        { code: REAL_CODE, videoTabViews: views },
        ...LATER_VIDEOS,
      ]);

      const metrics = calculate(links, post({ publicPageViews }));

      expect(metrics.timesNormal).toBeCloseTo(views / NORMAL_VIEWS);
      expect(metrics.timesNormalReason).toBeNull();
    },
  );

  it.each([
    [100_001, 10_000],
    [999, 10_000],
    [REAL_PUBLIC_PAGE_VIEWS, REAL_VIDEO_TAB_VIEWS],
  ])(
    "does not compare a video with %s public page views and %s in the tab",
    (publicPageViews, views) => {
      const links = tab([
        ...EARLIER_VIDEOS,
        { code: REAL_CODE, videoTabViews: views },
        ...LATER_VIDEOS,
      ]);

      const metrics = calculate(links, post({ publicPageViews }));

      expect(metrics.timesNormal).toBeNull();
      expect(metrics.timesNormalReason).toBe(
        InstagramTimesNormalReason.VIEWS_DIVERGE,
      );
      expect(metrics.viewsPerFollower).toBeCloseTo(publicPageViews / FOLLOWERS);
    },
  );

  it("tells the numbers diverge when the tab number comes from another account", () => {
    const metrics = calculate(
      tab(TAB, "another"),
      post({ publicPageViews: REAL_PUBLIC_PAGE_VIEWS }),
    );

    expect(metrics.timesNormalReason).toBe(
      InstagramTimesNormalReason.VIEWS_DIVERGE,
    );
  });

  it("keeps in the normal of the account a video whose numbers diverge", () => {
    const divergent = video("2026-03-01T12:00:00Z", 1e9);
    const divergentPost = post({ publicPageViews: 10 }, divergent.code);

    const metrics = calculate(tab([...TAB, divergent]), post(), [
      divergentPost,
    ]);

    expect(metrics.timesNormal).toBeCloseTo(
      REAL_VIDEO_TAB_VIEWS / ((NORMAL_VIEWS + 6000) / 2),
    );
  });

  it("has no mark for a video outside the tab", () => {
    const recent = makePostCode("2026-12-22T12:00:00Z");

    const metrics = calculate(tab(TAB), post({}, recent));

    expect(metrics.timesNormalMark).toBeNull();
  });
});
