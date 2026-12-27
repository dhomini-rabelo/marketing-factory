import { normalizeInstagramHandle } from "@domain/competitor-analysis/application/utils/normalize-instagram-handle";
import { calculateMedian } from "@domain/competitor-analysis/application/utils/calculate-median";
import { readPostCodeDate } from "@domain/competitor-analysis/application/utils/read-post-code";
import {
  hasDivergentViews,
  readAccountTab,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/find-video-tab-link";
import { InstagramLink } from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import {
  InstagramPost,
  InstagramPostFacts,
  InstagramTimesNormalMark,
  InstagramTimesNormalReason,
  InstagramViewsPerFollowerReason,
} from "@domain/competitor-analysis/enterprise/entities/instagram-post";

const MINIMUM_OTHER_VIDEOS = 5;
const RECENT_DAYS = 7;
const MILLISECONDS_PER_DAY = 86_400_000;

type ViewsPerFollower = {
  viewsPerFollower: number | null;
  viewsPerFollowerReason: InstagramViewsPerFollowerReason | null;
};

type TimesNormal = {
  timesNormal: number | null;
  timesNormalReason: InstagramTimesNormalReason | null;
};

export type InstagramPostMetrics = ViewsPerFollower &
  TimesNormal & {
    timesNormalMark: InstagramTimesNormalMark | null;
  };

interface Input {
  post: InstagramPost;
  posts: InstagramPost[];
  links: InstagramLink[];
}

type TabVideo = {
  tab: InstagramLink[];
  index: number;
};

export function calculatePostMetrics(input: Input): InstagramPostMetrics {
  const tab = readAccountTab(input);
  const index = tab.findIndex((link) => link.code === input.post.code);
  const timesNormal = hasDivergentViews(input)
    ? missingTimesNormal(InstagramTimesNormalReason.VIEWS_DIVERGE)
    : calculateTimesNormal({ tab, index }, input.posts);

  return {
    ...calculateViewsPerFollower(input.post.facts),
    ...timesNormal,
    timesNormalMark: readTimesNormalMark({ tab, index }),
  };
}

function calculateViewsPerFollower(
  facts: InstagramPostFacts,
): ViewsPerFollower {
  const { publicPageViews, followers } = facts;

  if (publicPageViews === null) {
    return missingViewsPerFollower(
      InstagramViewsPerFollowerReason.PUBLIC_PAGE_VIEWS_NOT_MEASURED,
    );
  }

  if (followers === null) {
    return missingViewsPerFollower(
      InstagramViewsPerFollowerReason.FOLLOWERS_NOT_MEASURED,
    );
  }

  if (followers === 0) {
    return missingViewsPerFollower(
      InstagramViewsPerFollowerReason.FOLLOWERS_IS_ZERO,
    );
  }

  return {
    viewsPerFollower: publicPageViews / followers,
    viewsPerFollowerReason: null,
  };
}

function missingViewsPerFollower(
  reason: InstagramViewsPerFollowerReason,
): ViewsPerFollower {
  return { viewsPerFollower: null, viewsPerFollowerReason: reason };
}

function calculateTimesNormal(
  { tab, index }: TabVideo,
  posts: InstagramPost[],
): TimesNormal {
  if (tab.length === 0) {
    return missingTimesNormal(InstagramTimesNormalReason.VIDEO_TAB_NOT_READ);
  }

  if (index < 0) {
    return missingTimesNormal(InstagramTimesNormalReason.NOT_IN_VIDEO_TAB);
  }

  const views = tab[index].videoTabViews;

  if (views === null) {
    return missingTimesNormal(
      InstagramTimesNormalReason.VIDEO_TAB_VIEWS_NOT_MEASURED,
    );
  }

  const otherViews = readNormalViews({ tab, index }, posts);

  if (otherViews.length < MINIMUM_OTHER_VIDEOS) {
    return missingTimesNormal(
      InstagramTimesNormalReason.FEWER_THAN_FIVE_OTHER_VIDEOS,
    );
  }

  const normal = calculateMedian(otherViews);

  if (normal === 0) {
    return missingTimesNormal(InstagramTimesNormalReason.NORMAL_IS_ZERO);
  }

  return { timesNormal: views / normal, timesNormalReason: null };
}

function missingTimesNormal(reason: InstagramTimesNormalReason): TimesNormal {
  return { timesNormal: null, timesNormalReason: reason };
}

export function readWholeTabNormalViews(
  tab: InstagramLink[],
  posts: InstagramPost[],
): number[] {
  return readNormalViews({ tab, index: -1 }, posts);
}

function readNormalViews(
  { tab, index }: TabVideo,
  posts: InstagramPost[],
): number[] {
  return tab.flatMap((link, position) => {
    const isLeftOut =
      position === index ||
      isRecent(link) ||
      isPinned({ tab, index: position }) ||
      isOfAnotherAccount(link, posts);

    return isLeftOut || link.videoTabViews === null ? [] : [link.videoTabViews];
  });
}

function readTimesNormalMark({
  tab,
  index,
}: TabVideo): InstagramTimesNormalMark | null {
  if (index < 0) {
    return null;
  }

  if (isRecent(tab[index])) {
    return InstagramTimesNormalMark.RECENT;
  }

  return isPinned({ tab, index }) ? InstagramTimesNormalMark.PINNED : null;
}

function isRecent(link: InstagramLink): boolean {
  const age = link.readAt.getTime() - readPublishedTime(link);

  return age < RECENT_DAYS * MILLISECONDS_PER_DAY;
}

function isPinned({ tab, index }: TabVideo): boolean {
  const next = tab[index + 1];

  return (
    next !== undefined &&
    readPublishedTime(tab[index]) < readPublishedTime(next)
  );
}

function isOfAnotherAccount(
  link: InstagramLink,
  posts: InstagramPost[],
): boolean {
  return posts.some(
    (post) =>
      post.code === link.code &&
      post.account !== null &&
      normalizeInstagramHandle(post.account) !==
        normalizeInstagramHandle(link.source),
  );
}

function readPublishedTime(link: InstagramLink): number {
  return readPostCodeDate(link.code).getTime();
}
