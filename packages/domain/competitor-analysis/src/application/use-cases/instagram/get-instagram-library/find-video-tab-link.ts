import { normalizeInstagramHandle } from "@domain/competitor-analysis/application/utils/normalize-instagram-handle";
import {
  InstagramLink,
  InstagramLinkOrigin,
} from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import { InstagramPost } from "@domain/competitor-analysis/enterprise/entities/instagram-post";

const VIEWS_DIVERGENCE_LIMIT = 10;

interface Input {
  post: InstagramPost;
  links: InstagramLink[];
}

export function readAccountTab({ post, links }: Input): InstagramLink[] {
  return links
    .filter(
      (link) =>
        link.origin === InstagramLinkOrigin.VIDEO_TAB &&
        post.account !== null &&
        normalizeInstagramHandle(link.source) ===
          normalizeInstagramHandle(post.account),
    )
    .sort((left, right) => left.position - right.position);
}

export function findVideoTabLink(input: Input): InstagramLink | undefined {
  const ownLink = readAccountTab(input).find(
    ({ code }) => code === input.post.code,
  );

  return ownLink ?? findInOtherVideoTabs(input);
}

export function hasDivergentViews(input: Input): boolean {
  const publicPageViews = input.post.facts.publicPageViews;
  const videoTabViews = findVideoTabLink(input)?.videoTabViews;

  if (!publicPageViews || !videoTabViews) {
    return false;
  }

  const larger = Math.max(publicPageViews, videoTabViews);
  const smaller = Math.min(publicPageViews, videoTabViews);

  return larger > smaller * VIEWS_DIVERGENCE_LIMIT;
}

function findInOtherVideoTabs({
  post,
  links,
}: Input): InstagramLink | undefined {
  const sightings = links.filter(
    (link) =>
      link.origin === InstagramLinkOrigin.VIDEO_TAB && link.code === post.code,
  );
  const [newestMeasured] = sightings.sort(compareByMeasurementAndRecency);

  return newestMeasured;
}

function compareByMeasurementAndRecency(
  left: InstagramLink,
  right: InstagramLink,
): number {
  return (
    Number(right.videoTabViews !== null) -
      Number(left.videoTabViews !== null) ||
    right.readAt.getTime() - left.readAt.getTime() ||
    left.source.localeCompare(right.source)
  );
}
