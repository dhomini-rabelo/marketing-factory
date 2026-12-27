import { ID, UseCase, createID } from "@domain/base";
import type { CompetitorAnalysisRepos } from "@domain/competitor-analysis/application/types/repositories";
import {
  InstagramDescribedPost,
  describeInstagramPost,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/describe-post";
import {
  InstagramTopicSummary,
  hasConfirmedTopic,
  summarizeTopic,
} from "@domain/competitor-analysis/application/use-cases/instagram/get-instagram-library/summarize-topic";
import { resolveInstagramCollection } from "@domain/competitor-analysis/application/use-cases/instagram/resolve-instagram-collection";
import { InstagramTopic } from "@domain/competitor-analysis/enterprise/entities/instagram-topic";

export type InstagramLibrary = {
  collectionId: ID;
  totalPosts: number;
  topicOrder: InstagramTopic[];
  topics: InstagramTopicSummary[];
  posts: InstagramDescribedPost[];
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
      "project" | "instagramCollection" | "instagramSession" | "instagramPost"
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
    const topicOrder = Object.values(InstagramTopic);
    const posts = this.sortByPublicPageViews(
      states
        .filter(hasConfirmedTopic)
        .map((state) => describeInstagramPost({ state, posts: states, links })),
    );

    return {
      collectionId: collection.id,
      totalPosts: posts.length,
      topicOrder,
      topics: topicOrder.map((topic) =>
        summarizeTopic({ topic, posts: states, hashtags, profiles, links }),
      ),
      posts,
    };
  }

  private sortByPublicPageViews(
    posts: InstagramDescribedPost[],
  ): InstagramDescribedPost[] {
    const readViews = ({ post }: InstagramDescribedPost) =>
      post.facts.publicPageViews ?? -1;

    return [...posts].sort((left, right) => readViews(right) - readViews(left));
  }
}
