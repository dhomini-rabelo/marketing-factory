import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { mockApi, type MockRoutes } from "@/__tests__/utils/mock-api";
import { renderWithProviders } from "@/__tests__/utils/render-with-providers";
import { API_ROUTES } from "@/api/routes";
import { PostLibrary } from "@/pages/instagram/components/post-library/post-library";
import { PostSelectionProvider } from "@/pages/instagram/components/post-library/post-selection-provider";
import { ComparisonBlock } from "@/pages/instagram/components/questions/comparisons/comparison-block";
import { LibraryFilterButton } from "@/pages/instagram/components/questions/comparisons/library-filter-button";
import {
  buildInstagramCollectionSummary,
  buildInstagramComparisons,
  buildInstagramLibrary,
  buildInstagramPost,
} from "@/pages/instagram/utils/__tests__/instagram-factory";

const collectionsRoute = `GET ${API_ROUTES.instagram.collections("p1")}`;
const comparisonsRoute = `GET ${API_ROUTES.instagram.comparisons("p1", "c1")}`;
const libraryRoute = `GET ${API_ROUTES.instagram.library("p1", "c1")}`;

const serverError = {
  status: 500,
  body: { error: { code: "INTERNAL_ERROR", message: "Falhou" } },
};

const library = buildInstagramLibrary({
  posts: [
    buildInstagramPost({ code: "post1" }),
    buildInstagramPost({ code: "post2" }),
  ],
});

function renderBlock(routes: MockRoutes, codes: string[] = []) {
  mockApi({
    [collectionsRoute]: {
      body: { collections: [buildInstagramCollectionSummary()] },
    },
    [libraryRoute]: { body: library },
    [comparisonsRoute]: { body: buildInstagramComparisons() },
    ...routes,
  });

  return renderWithProviders(
    <PostSelectionProvider collectionId="c1">
      <PostLibrary collectionId="c1" />
      <ComparisonBlock questionId="5.3">
        {() => <LibraryFilterButton codes={codes} about="pergunta" />}
      </ComparisonBlock>
    </PostSelectionProvider>,
    { initialEntry: "/projects/p1", routePath: "/projects/:projectId" },
  );
}

function findBlock() {
  return screen.findByRole("region", { name: "Conta do app da pergunta 5.3" });
}

describe("comparison block", () => {
  it("shows the title with the date of the latest reading", async () => {
    renderBlock({});

    expect(
      await screen.findByText("Conta do app · leitura de 20/12/2026"),
    ).toBeInTheDocument();
  });

  it("shows the failure and reads again on request", async () => {
    let attempts = 0;
    const { user } = renderBlock({
      [comparisonsRoute]: () => {
        attempts += 1;
        return attempts === 1
          ? serverError
          : { body: buildInstagramComparisons() };
      },
    });
    const block = within(await findBlock());

    await user.click(
      await block.findByRole("button", { name: "Tentar de novo a conta" }),
    );

    expect(
      await screen.findByText("Conta do app · leitura de 20/12/2026"),
    ).toBeInTheDocument();
    expect(block.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("filters the library by the posts of the account and says how many are there", async () => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
    const { user } = renderBlock({}, ["post1", "post2", "outside"]);

    await user.click(
      await screen.findByRole("button", {
        name: "pergunta: ver 2 de 3 no acervo",
      }),
    );

    expect(
      await screen.findByRole("heading", { name: "2 posts com este filtro" }),
    ).toBeInTheDocument();
  });

  it("names a single post and hides the button when no post is in the library", async () => {
    renderBlock({}, ["post1"]);

    expect(
      await screen.findByRole("button", {
        name: "pergunta: ver o post no acervo",
      }),
    ).toBeInTheDocument();
  });

  it("shows no button for posts outside the library", async () => {
    renderBlock({}, ["outside"]);

    await screen.findByText("Conta do app · leitura de 20/12/2026");

    expect(
      screen.queryByRole("button", { name: /^pergunta:/ }),
    ).not.toBeInTheDocument();
  });
});
