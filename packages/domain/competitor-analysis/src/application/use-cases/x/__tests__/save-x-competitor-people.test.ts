import { beforeEach, describe, expect, it } from "vitest";
import { makeProject } from "@domain/competitor-analysis/application/__tests__/factories/project";
import {
  makeXMention,
  makeXPost,
  makeXRepresentative,
  makeXRepresentativePost,
  makeXVideo,
} from "@domain/competitor-analysis/application/__tests__/factories/x-competitor";
import {
  makeXCompetitorDocument,
  makeXRound,
  makeXSignal,
} from "@domain/competitor-analysis/application/__tests__/factories/x-round";
import { InMemoryProjectRepository } from "@domain/competitor-analysis/application/__tests__/repositories/project";
import { InMemoryXRoundRepository } from "@domain/competitor-analysis/application/__tests__/repositories/x-round";
import { SaveXCompetitorUseCase } from "@domain/competitor-analysis/application/use-cases/x/save-x-competitor/save-x-competitor";
import {
  XBrandResponseAuthor,
  XBrandResponseStatus,
  XCollectionStatus,
  XCompetitorDocument,
  XEventKind,
  XPersonPostAbout,
  XPersonPostSource,
  XPostSource,
  XRepresentativePost,
  XSpeakerInterest,
  XSpeakerRelation,
  XStageStatus,
  XSwitchStatus,
} from "@domain/competitor-analysis/enterprise/entities/x-competitor-data";

let xRoundRepository: InMemoryXRoundRepository;
let sut: SaveXCompetitorUseCase;
const project = makeProject();
const round = makeXRound({
  projectId: project.id,
  expectedCompetitors: [{ name: "Acme", normalizedName: "acme" }],
});

beforeEach(() => {
  const projectRepository = new InMemoryProjectRepository();
  xRoundRepository = new InMemoryXRoundRepository();
  projectRepository.items.push(project);
  xRoundRepository.rounds.push(round);
  sut = new SaveXCompetitorUseCase({
    project: projectRepository,
    xRound: xRoundRepository,
  });
});

function save(overrides: Partial<XCompetitorDocument>) {
  return sut.execute({
    projectId: project.id.toValue(),
    roundId: round.id.toValue(),
    name: "Acme",
    data: makeXCompetitorDocument({
      status: XCollectionStatus.PARTIAL,
      ...overrides,
    }),
  });
}

async function accept(overrides: Partial<XCompetitorDocument>) {
  const response = await save(overrides);

  return response.competitor.props.data;
}

async function listIssues(overrides: Partial<XCompetitorDocument>) {
  const error = await save(overrides).then(
    () => null,
    (rejection) => rejection,
  );

  expect(error).not.toBeNull();

  return (error.fields as { field: string; code: string }[]).map(
    (issue) => `${issue.field}:${issue.code}`,
  );
}

function makePersonPosts(
  count: number,
  overrides: Partial<XRepresentativePost> = {},
  first = 0,
) {
  return Array.from({ length: count }, (_, index) =>
    makeXRepresentativePost({
      url: `https://x.com/ana/status/${1000 + first + index}`,
      ...overrides,
    }),
  );
}

function makePeople(openedByPerson: number[]) {
  return openedByPerson.map((opened, person) =>
    makeXRepresentative({
      handle: `person${person}`,
      posts: makePersonPosts(opened, { opened: true }, person * 10),
    }),
  );
}

function makeCompanyPosts(source: XPostSource, count: number, first: number) {
  return Array.from({ length: count }, (_, index) =>
    makeXPost({
      url: `https://x.com/acme/status/${first + index}`,
      source,
      isReply: source === XPostSource.REPLY,
    }),
  );
}

describe("SaveXCompetitorUseCase brand replies", () => {
  const replyTo = {
    url: "https://x.com/i/status/900",
    text: "Is there an API?",
    textPt: "Tem API?",
    publishedAt: "2026-08-02",
  };

  it("keeps a reply of the brand with the post it answers", async () => {
    const data = await accept({
      posts: [makeXPost({ source: XPostSource.REPLY, isReply: true, replyTo })],
    });

    expect(data.posts[0].replyTo).toEqual(replyTo);
  });

  it("requires a post of the reply source to be a reply and checks what it answers", async () => {
    const issues = await listIssues({
      posts: [
        makeXPost({ source: XPostSource.REPLY, isReply: false }),
        makeXPost({
          url: "https://x.com/acme/status/101",
          isReply: false,
          replyTo: {
            url: "https://x.com/acme",
            text: "a".repeat(281),
            textPt: "a".repeat(281),
            publishedAt: "yesterday",
          },
        }),
      ],
    });

    expect(issues).toEqual([
      "posts[0].isReply:INVALID_OPTION",
      "posts[1].replyTo:INVALID_OPTION",
      "posts[1].replyTo.url:INVALID_POST_URL",
      "posts[1].replyTo.text:TOO_LONG",
      "posts[1].replyTo.textPt:TOO_LONG",
      "posts[1].replyTo.publishedAt:INVALID_DATE",
    ]);
  });

  it("takes 70 posts of the official account and no more than 15 replies", async () => {
    const posts = [
      ...makeCompanyPosts(XPostSource.RECENT, 30, 100),
      ...makeCompanyPosts(XPostSource.SEARCH, 24, 200),
      ...makeCompanyPosts(XPostSource.PINNED, 1, 300),
      ...makeCompanyPosts(XPostSource.REPLY, 15, 400),
    ];

    await expect(accept({ posts })).resolves.toBeDefined();
    expect(
      await listIssues({ posts: makeCompanyPosts(XPostSource.REPLY, 16, 400) }),
    ).toEqual(["posts:TOO_MANY_ITEMS"]);
  });
});

describe("SaveXCompetitorUseCase people", () => {
  const unread = makeXRepresentative({
    reading: null,
    posts: [makeXRepresentativePost({ source: null, about: null })],
  });

  it("takes people still without a reading while the stage is open", async () => {
    const stages = {
      ...makeXCompetitorDocument().stages,
      people: XStageStatus.INTERRUPTED,
    };

    const data = await accept({
      stages,
      representatives: [unread],
    });

    expect(data.representatives[0].reading).toBeNull();
  });

  it("requires the reading, the source and the subject once the stage is done", async () => {
    expect(await listIssues({ representatives: [unread] })).toEqual([
      "representatives[0].reading:REQUIRED",
      "representatives[0].posts[0].source:REQUIRED",
      "representatives[0].posts[0].about:REQUIRED",
    ]);
  });

  it("refuses a role type and a reading out of the rules", async () => {
    const issues = await listIssues({
      representatives: [
        makeXRepresentative({
          roleType: "intern" as never,
          reading: {
            start: "2026-12-02",
            end: "2026-12-01",
            originalsRead: 11,
            reachedLimit: false,
            isContinuous: true,
          },
          posts: makePersonPosts(1),
        }),
      ],
    });

    expect(issues).toEqual([
      "representatives[0].roleType:INVALID_OPTION",
      "representatives[0].reading.end:INVALID_DATE",
      "representatives[0].reading.originalsRead:INVALID_NUMBER",
      "representatives[0].reading.originalsRead:INVALID_OPTION",
    ]);
  });

  it("takes 10 recent and 6 searched posts per person and refuses one more of each", async () => {
    const searched = makePersonPosts(
      6,
      { source: XPersonPostSource.SEARCH },
      50,
    );

    await expect(
      accept({
        representatives: [
          makeXRepresentative({ posts: [...makePersonPosts(10), ...searched] }),
        ],
      }),
    ).resolves.toBeDefined();
    const issues = await listIssues({
      representatives: [
        makeXRepresentative({
          posts: [
            ...makePersonPosts(11),
            ...makePersonPosts(7, { source: XPersonPostSource.SEARCH }, 50),
          ],
        }),
      ],
    });

    expect(
      issues.filter(
        (issue) => issue === "representatives[0].posts:TOO_MANY_ITEMS",
      ),
    ).toHaveLength(3);
  });

  it("takes 2 opened posts per person and 8 in the competitor", async () => {
    await expect(
      accept({ representatives: makePeople([2, 2, 2, 2]) }),
    ).resolves.toBeDefined();
    expect(
      await listIssues({ representatives: makePeople([2, 2, 2, 2, 1]) }),
    ).toEqual(["representatives:TOO_MANY_ITEMS"]);
    expect(await listIssues({ representatives: makePeople([3]) })).toEqual([
      "representatives[0].posts:TOO_MANY_ITEMS",
    ]);
  });

  it("takes the post of a person at the text limits and refuses one above", async () => {
    const url = (length: number) => {
      const base = "https://x.com/ana/status/3?q=";

      return `${base}${"a".repeat(length - base.length)}`;
    };
    const person = (size: number) =>
      makeXRepresentative({
        posts: [
          makeXRepresentativePost({
            url: url(120 + size),
            text: "a".repeat(400 + size),
            textPt: "a".repeat(400 + size),
            whyItWorked: "a".repeat(300 + size),
          }),
        ],
      });

    await expect(
      accept({ representatives: [person(0)] }),
    ).resolves.toBeDefined();
    expect(await listIssues({ representatives: [person(1)] })).toEqual([
      "representatives[0].posts[0].url:TOO_LONG",
      "representatives[0].posts[0].text:TOO_LONG",
      "representatives[0].posts[0].textPt:TOO_LONG",
      "representatives[0].posts[0].whyItWorked:TOO_LONG",
    ]);
  });

  it("refuses an unknown theme and what only an opened post has", async () => {
    const issues = await listIssues({
      representatives: [
        makeXRepresentative({
          posts: [
            makeXRepresentativePost({
              theme: "unknown",
              video: makeXVideo(),
              repliesRead: 2,
            }),
          ],
        }),
      ],
    });

    expect(issues).toEqual([
      "representatives[0].posts[0].theme:UNKNOWN_REFERENCE",
      "representatives[0].posts[0].video:INVALID_OPTION",
      "representatives[0].posts[0].repliesRead:INVALID_OPTION",
    ]);
  });

  it("takes a personal post only with date, format and numbers", async () => {
    const personal = makeXRepresentativePost({
      about: XPersonPostAbout.OTHER,
      text: "",
      opening: null,
    });

    await expect(
      accept({ representatives: [makeXRepresentative({ posts: [personal] })] }),
    ).resolves.toBeDefined();
    expect(
      await listIssues({
        representatives: [
          makeXRepresentative({
            posts: [
              {
                ...personal,
                text: "Holidays",
                textPt: "Férias",
                whyItWorked: "Family",
              },
            ],
          }),
        ],
      }),
    ).toEqual([
      "representatives[0].posts[0].text:INVALID_OPTION",
      "representatives[0].posts[0].textPt:INVALID_OPTION",
      "representatives[0].posts[0].whyItWorked:INVALID_OPTION",
    ]);
  });

  it("takes a reply signal from the post of a person only without the answer of the brand", async () => {
    const representatives = [
      makeXRepresentative({ posts: makePersonPosts(1) }),
    ];
    const signal = (brandReplied: boolean | null) =>
      makeXSignal({
        id: "s1",
        sourceUrl: "https://x.com/ana/status/1000",
        brandReplied,
      });

    await expect(
      accept({ representatives, signals: [signal(null)] }),
    ).resolves.toBeDefined();
    expect(
      await listIssues({ representatives, signals: [signal(true)] }),
    ).toEqual(["signals[0].brandReplied:INVALID_OPTION"]);
  });
});

describe("SaveXCompetitorUseCase privacy of replies, mentions and moments", () => {
  const stranger = "Ask @stranger";
  const redacted = "Ask @…";
  const thirdParty = (number: number) =>
    `https://x.com/stranger/status/${number}`;
  const anonymous = (number: number) => `https://x.com/i/status/${number}`;

  it("saves no handle and no author of a third party", async () => {
    const data = await accept({
      posts: [
        makeXPost({
          isReply: true,
          replyTo: {
            url: thirdParty(900),
            text: stranger,
            textPt: stranger,
            publishedAt: null,
          },
        }),
      ],
      mentions: [
        makeXMention({
          url: thirdParty(200),
          speaker: {
            interest: XSpeakerInterest.VENDOR,
            relation: XSpeakerRelation.UNKNOWN,
            evidence: stranger,
          },
          switch: {
            from: stranger,
            to: stranger,
            reason: stranger,
            status: XSwitchStatus.SWITCHED,
          },
          brandResponse: {
            status: XBrandResponseStatus.REPLIED,
            by: XBrandResponseAuthor.PERSON,
            date: "2026-12-02",
            url: thirdParty(901),
            text: stranger,
            textPt: stranger,
          },
        }),
      ],
      signals: [
        makeXSignal({
          id: "s1",
          sourceUrl: "https://x.com/acme/status/100",
          itemUrl: thirdParty(902),
        }),
      ],
      events: [
        {
          id: "data-aug",
          kind: XEventKind.INCIDENT,
          date: "2026-08-11",
          title: stranger,
          evidenceUrls: [thirdParty(200)],
        },
      ],
    });

    expect(data.posts[0].replyTo).toMatchObject({
      url: anonymous(900),
      text: redacted,
      textPt: redacted,
    });
    expect(data.mentions[0]).toMatchObject({
      speaker: { evidence: redacted },
      switch: { from: redacted, to: redacted, reason: redacted },
      brandResponse: { url: anonymous(901), text: redacted, textPt: redacted },
    });
    expect(data.signals[0].itemUrl).toBe(anonymous(902));
    expect(data.events[0]).toMatchObject({
      title: redacted,
      evidenceUrls: [anonymous(200)],
    });
    expect(JSON.stringify(data)).not.toContain("stranger");
  });
});
