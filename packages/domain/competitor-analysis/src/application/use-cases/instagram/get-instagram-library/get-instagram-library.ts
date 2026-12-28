import { ID, UseCase, createID } from "@domain/base";
import type { InstagramPostState } from "@domain/competitor-analysis/application/repositories/instagram-post";
import type { CompetitorAnalysisRepos } from "@domain/competitor-analysis/application/types/repositories";
import {
  InstagramDescribedPost,
  describeInstagramPost,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/describe-post";
import { countReadComments } from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/count-read-comments";
import {
  InstagramTopicSummary,
  hasConfirmedTopic,
  summarizeTopic,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/summarize-topic";
import { resolveInstagramCollection } from "@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection";
import type { InstagramCommentReading } from "@domain/competitor-analysis/enterprise/entities/instagram-comment-reading";
import type { InstagramLink } from "@domain/competitor-analysis/enterprise/entities/instagram-link";
import { InstagramTopic } from "@domain/competitor-analysis/enterprise/entities/instagram-topic";

export type InstagramListedPost = InstagramDescribedPost & {
  readCommentsCount: number | null;
};

export type InstagramLibrary = {
  collectionId: ID;
  totalPosts: number;
  topicOrder: InstagramTopic[];
  topics: InstagramTopicSummary[];
  posts: InstagramListedPost[];
  postsWithoutConfirmedTopic: InstagramListedPost[];
};

interface Payload {
  projectId: string;
  collectionId: string;
}

type Response = InstagramLibrary;

export class GetInstagramLibraryUseCase implements UseCase<Payload, Response> {
  constructor(
    private readonly repos: Pick<
      CompetitorAnalysisRepos,
      | "project"
      | "instagramCollection"
      | "instagramSession"
      | "instagramPost"
      | "instagramCommentReading"
    >,
  ) {}

  async execute(payload: Payload): Promise<Response> {
    const projectId = createID(payload.projectId);

    await this.repos.project.getOrThrow(projectId);

    const collection = await resolveInstagramCollection(this.repos, {
      projectId,
      collectionId: payload.collectionId,
    });
    const states = await this.repos.instagramPost.listPosts(collection.id);
    const links = await this.repos.instagramSession.listLinks(collection.id);
    const hashtags = await this.repos.instagramSession.listHashtags(
      collection.id,
    );
    const profiles = await this.repos.instagramSession.listProfiles(
      collection.id,
    );
    const readings = await this.repos.instagramCommentReading.list(
      collection.id,
    );
    const readingByCode = new Map(
      readings.map((reading) => [reading.code, reading]),
    );
    const topicOrder = Object.values(InstagramTopic);
    const posts = this.buildListedPosts({
      selected: states.filter(hasConfirmedTopic),
      states,
      links,
      readingByCode,
    });

    return {
      collectionId: collection.id,
      totalPosts: posts.length,
      topicOrder,
      topics: topicOrder.map((topic) =>
        summarizeTopic({ topic, posts: states, hashtags, profiles, links }),
      ),
      posts,
      postsWithoutConfirmedTopic: this.buildListedPosts({
        selected: states.filter((state) => !hasConfirmedTopic(state)),
        states,
        links,
        readingByCode,
      }),
    };
  }

  private buildListedPosts(input: {
    selected: InstagramPostState[];
    states: InstagramPostState[];
    links: InstagramLink[];
    readingByCode: Map<string, InstagramCommentReading>;
  }): InstagramListedPost[] {
    return this.sortByPublicPageViews(
      input.selected.map((state) => ({
        ...describeInstagramPost({
          state,
          posts: input.states,
          links: input.links,
        }),
        readCommentsCount: countReadComments(
          input.readingByCode.get(state.post.code) ?? null,
        ),
      })),
    );
  }

  private sortByPublicPageViews(
    posts: InstagramListedPost[],
  ): InstagramListedPost[] {
    const readViews = ({ post }: InstagramListedPost) =>
      post.facts.publicPageViews ?? -1;

    return [...posts].sort((left, right) => readViews(right) - readViews(left));
  }
}
