import type { InstagramPostState } from "@domain/competitor-analysis/application/repositories/instagram-post";
import {
  InstagramPostMetrics,
  calculatePostMetrics,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/calculate-post-metrics";
import {
  findVideoTabLink,
  readAccountTab,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/find-video-tab-link";
import { InstagramLink } from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import {
  InstagramPost,
  InstagramTimesNormalReason,
} from "@domain/competitor-analysis/enterprise/entities/instagram-post";

export type InstagramVideoTabViews = {
  value: number | null;
  readAt: Date | null;
  handle: string | null;
  reason: string | null;
};

export type InstagramDescribedPost = InstagramPostState & {
  metrics: InstagramPostMetrics;
  videoTabViews: InstagramVideoTabViews;
};

interface Input {
  state: InstagramPostState;
  posts: InstagramPostState[];
  links: InstagramLink[];
}

export function describeInstagramPost({
  state,
  posts,
  links,
}: Input): InstagramDescribedPost {
  const { post } = state;

  return {
    ...state,
    metrics: calculatePostMetrics({
      post,
      posts: posts.map((other) => other.post),
      links,
    }),
    videoTabViews: readVideoTabViews({ post, links }),
  };
}

function readVideoTabViews(input: {
  post: InstagramPost;
  links: InstagramLink[];
}): InstagramVideoTabViews {
  const link = findVideoTabLink(input);

  if (!link) {
    const reason =
      readAccountTab(input).length === 0
        ? InstagramTimesNormalReason.VIDEO_TAB_NOT_READ
        : InstagramTimesNormalReason.NOT_IN_VIDEO_TAB;

    return { value: null, readAt: null, handle: null, reason };
  }

  const wasMeasured = link.videoTabViews !== null;

  return {
    value: link.videoTabViews,
    readAt: wasMeasured ? link.readAt : null,
    handle: link.source,
    reason: wasMeasured ? null : link.videoTabViewsReason,
  };
}
