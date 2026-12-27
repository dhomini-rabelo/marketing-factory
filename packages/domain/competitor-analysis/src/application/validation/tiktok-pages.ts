import { TiktokRoundRule } from '@domain/competitor-analysis/application/errors/tiktok-round-rejected-error'
import { normalizeCompetitorName } from '@domain/competitor-analysis/enterprise/entities/competitor'
import {
  TiktokAccountConfirmation,
  TiktokInsideVideo,
  TiktokPagesStudy,
  TiktokPost,
  TiktokProfile,
  TiktokRoundData,
  TiktokVideoSearch,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-round-data'
import {
  readTiktokVideoAccount,
  readTiktokVideoNumber,
  readTiktokVideoSeconds,
} from '@domain/competitor-analysis/enterprise/entities/tiktok-video-number'
import type { FieldIssue } from '@domain/projects'

const MILLISECONDS_PER_SECOND = 1000
const READING_SLACK_SECONDS = 86_400
const EARLIEST_VIDEO_SECONDS = Date.UTC(2016, 0, 1) / MILLISECONDS_PER_SECOND
const FIRST_SEARCH_ITEM = 7
const LAST_BRAND_SEARCH_ITEM = 18
const LAST_SEARCH_ITEM = 24
const BRAND_PROFILE_TOTAL = 6

type Reference<Id> = { field: string; id: Id }
type BrandSearch = TiktokVideoSearch & { brand: string }

export function checkTiktokPages(data: TiktokRoundData): FieldIssue[] {
  const isSecondScript = data.scriptVersion === 2

  if (!data.tiktokPages) {
    return isSecondScript ? [{ field: 'tiktokPages', code: TiktokRoundRule.PAGES_REQUIRED }] : []
  }

  if (!isSecondScript) {
    return [{ field: 'tiktokPages', code: TiktokRoundRule.PAGES_WITHOUT_SCRIPT }]
  }

  return [
    ...checkDuplicatedVideos(data.tiktokPages.posts),
    ...checkVideoLinks(data.tiktokPages.posts),
    ...checkVideoAccounts(data.tiktokPages.posts),
    ...checkVideoDates(data.tiktokPages),
    ...checkVideoReferences(data.tiktokPages),
    ...checkItemReferences(data.tiktokPages),
    ...checkProfileAccounts(data.tiktokPages),
    ...checkVideoTotals(data.tiktokPages),
    ...checkBrandMentions(data.tiktokPages),
    ...checkDuplicatedBrandMentions(data.tiktokPages.posts),
    ...checkDuplicatedBrandProfiles(data.tiktokPages.profiles),
    ...checkDuplicatedCreatorItems(data.tiktokPages.profiles),
    ...checkSearchBrands(data.tiktokPages),
    ...checkSearchBrandSlots(data.tiktokPages.searches),
    ...checkDuplicatedSearchItems(data.tiktokPages.searches),
    ...checkSearchItemVideos(data.tiktokPages),
    ...checkDuplicatedInsideVideos(data.tiktokPages.insideVideos),
    ...checkInsideVideosSeen(data.tiktokPages),
  ]
}

function checkDuplicatedVideos(posts: TiktokPost[]): FieldIssue[] {
  const videoIds = posts.map((post) => post.videoId)

  return videoIds.flatMap((videoId, index) =>
    videoIds.indexOf(videoId) === index
      ? []
      : [
          {
            field: `tiktokPages.posts[${index}].videoId`,
            code: TiktokRoundRule.DUPLICATED_VIDEO,
            variables: [videoId],
          },
        ],
  )
}

function checkVideoLinks(posts: TiktokPost[]): FieldIssue[] {
  return posts.flatMap(({ url, videoId }, index) =>
    readTiktokVideoNumber(url) === videoId
      ? []
      : [
          {
            field: `tiktokPages.posts[${index}].url`,
            code: TiktokRoundRule.VIDEO_LINK_MISMATCH,
            variables: [videoId],
          },
        ],
  )
}

function checkVideoAccounts(posts: TiktokPost[]): FieldIssue[] {
  return posts.flatMap(({ url, account }, index) => {
    const linkAccount = readTiktokVideoAccount(url)

    if (linkAccount === null || linkAccount.toLowerCase() === account.toLowerCase()) {
      return []
    }

    return [
      {
        field: `tiktokPages.posts[${index}].account`,
        code: TiktokRoundRule.VIDEO_ACCOUNT_MISMATCH,
        variables: [linkAccount],
      },
    ]
  })
}

function checkVideoDates({ posts, pages }: TiktokPagesStudy): FieldIssue[] {
  return posts.flatMap(({ videoId, seenIn }, index) => {
    const readingSeconds = pages
      .filter((page) => seenIn.includes(page.item))
      .map((page) => Date.parse(page.readAt) / MILLISECONDS_PER_SECOND)
    const latestAllowed = Math.max(...readingSeconds) + READING_SLACK_SECONDS
    const publishedAt = readTiktokVideoSeconds(videoId)
    const isAfterReading = readingSeconds.length > 0 && publishedAt > latestAllowed

    if (publishedAt >= EARLIEST_VIDEO_SECONDS && !isAfterReading) {
      return []
    }

    return [
      {
        field: `tiktokPages.posts[${index}].videoId`,
        code: TiktokRoundRule.IMPLAUSIBLE_VIDEO_DATE,
      },
    ]
  })
}

function checkVideoReferences({ posts, searches, insideVideos }: TiktokPagesStudy): FieldIssue[] {
  const references = [
    ...searches.flatMap((search, index) =>
      search.videoIds.map((videoId, position) => ({
        field: `tiktokPages.searches[${index}].videoIds[${position}]`,
        id: videoId,
      })),
    ),
    ...insideVideos.map(({ videoId }, index) => ({
      field: `tiktokPages.insideVideos[${index}].videoId`,
      id: videoId,
    })),
  ]

  return listUnknownReferences(references, new Set(posts.map((post) => post.videoId)))
}

function checkItemReferences(study: TiktokPagesStudy): FieldIssue[] {
  const savedItems = new Set(study.pages.map((page) => page.item))

  return listUnknownReferences(listItemReferences(study), savedItems)
}

function listItemReferences({
  profiles,
  posts,
  searches,
  insideVideos,
}: TiktokPagesStudy): Reference<number>[] {
  const profileReferences = profiles.flatMap((profile, index) =>
    profile.confirmation === TiktokAccountConfirmation.NOT_FOUND
      ? []
      : [{ field: `tiktokPages.profiles[${index}].item`, id: profile.item }],
  )

  return [
    ...profileReferences,
    ...posts.flatMap(listPostItemReferences),
    ...searches.map(({ item }, index) => ({
      field: `tiktokPages.searches[${index}].item`,
      id: item,
    })),
    ...insideVideos.map(({ item }, index) => ({
      field: `tiktokPages.insideVideos[${index}].item`,
      id: item,
    })),
  ]
}

function listPostItemReferences(post: TiktokPost, index: number): Reference<number>[] {
  const seenInReferences = post.seenIn.map((item, position) => ({
    field: `tiktokPages.posts[${index}].seenIn[${position}]`,
    id: item,
  }))

  if (post.viewsItem === undefined) {
    return seenInReferences
  }

  const viewsItemReference = { field: `tiktokPages.posts[${index}].viewsItem`, id: post.viewsItem }

  return [...seenInReferences, viewsItemReference]
}

function checkProfileAccounts({ profiles, posts }: TiktokPagesStudy): FieldIssue[] {
  return profiles.flatMap((profile, index) => {
    const itemPosts = posts.filter((post) => post.seenIn.includes(profile.item))
    const isAccountUnmatched =
      itemPosts.length > 0 && listProfilePosts(posts, profile).length === 0

    if (!profile.account || !isAccountUnmatched) {
      return []
    }

    const foundAccounts = [...new Set(itemPosts.map((post) => `@${post.account}`))]

    return [
      {
        field: `tiktokPages.profiles[${index}].account`,
        code: TiktokRoundRule.PROFILE_ACCOUNT_MISMATCH,
        variables: [String(profile.item), foundAccounts.join(', ')],
      },
    ]
  })
}

function checkVideoTotals({ profiles, posts }: TiktokPagesStudy): FieldIssue[] {
  return profiles.flatMap((profile, index) => {
    const postCount = listProfilePosts(posts, profile).length

    if (profile.videoTotal === undefined || profile.videoTotal >= postCount) {
      return []
    }

    return [
      {
        field: `tiktokPages.profiles[${index}].videoTotal`,
        code: TiktokRoundRule.VIDEO_TOTAL_BELOW_POSTS,
        variables: [String(postCount), String(profile.item)],
      },
    ]
  })
}

function checkBrandMentions({ posts, searches }: TiktokPagesStudy): FieldIssue[] {
  return posts.flatMap((post, index) =>
    listUnansweredBrandSearches(post, searches).map(({ brand, item }) => ({
      field: `tiktokPages.posts[${index}].brandMentions`,
      code: TiktokRoundRule.BRAND_MENTION_REQUIRED,
      variables: [brand, String(item)],
    })),
  )
}

function listUnansweredBrandSearches(
  { videoId, brandMentions = [] }: TiktokPost,
  searches: TiktokVideoSearch[],
): BrandSearch[] {
  const answeredBrands = new Set(
    brandMentions.map(({ brand }) => normalizeCompetitorName(brand)),
  )
  const unanswered = searches.filter(
    (search): search is BrandSearch =>
      search.brand !== null &&
      search.videoIds.includes(videoId) &&
      !answeredBrands.has(normalizeCompetitorName(search.brand)),
  )
  const brands = unanswered.map(({ brand }) => normalizeCompetitorName(brand))

  return unanswered.filter((_, index) => brands.indexOf(brands[index]) === index)
}

function checkDuplicatedBrandMentions(posts: TiktokPost[]): FieldIssue[] {
  return posts.flatMap(({ brandMentions = [] }, index) => {
    const brands = brandMentions.map(({ brand }) => normalizeCompetitorName(brand))

    return listRepeatedPositions(brands).map((position) => ({
      field: `tiktokPages.posts[${index}].brandMentions[${position}].brand`,
      code: TiktokRoundRule.DUPLICATED_BRAND_MENTION,
      variables: [brandMentions[position].brand],
    }))
  })
}

function checkDuplicatedBrandProfiles(profiles: TiktokProfile[]): FieldIssue[] {
  const brands = profiles.map(({ owner }) =>
    'brand' in owner ? normalizeCompetitorName(owner.brand) : null,
  )

  return listRepeatedPositions(brands).map((position) => ({
    field: `tiktokPages.profiles[${position}].owner.brand`,
    code: TiktokRoundRule.DUPLICATED_BRAND_PROFILE,
    variables: listProfileBrands([profiles[position]]),
  }))
}

function checkDuplicatedCreatorItems(profiles: TiktokProfile[]): FieldIssue[] {
  const items = profiles.map(({ owner, item }) => ('creator' in owner ? item : null))

  return listRepeatedPositions(items).map((position) => ({
    field: `tiktokPages.profiles[${position}].item`,
    code: TiktokRoundRule.DUPLICATED_CREATOR_ITEM,
    variables: [String(profiles[position].item)],
  }))
}

function checkSearchBrandSlots(searches: TiktokVideoSearch[]): FieldIssue[] {
  return searches.flatMap(({ item, brand }, index) => {
    const isBrandItem = item <= LAST_BRAND_SEARCH_ITEM

    if (!isSearchItem(item) || isBrandItem === (brand !== null)) {
      return []
    }

    return [
      {
        field: `tiktokPages.searches[${index}].brand`,
        code: isBrandItem
          ? TiktokRoundRule.BRAND_SEARCH_WITHOUT_BRAND
          : TiktokRoundRule.CATEGORY_SEARCH_WITH_BRAND,
        variables: [String(item)],
      },
    ]
  })
}

function checkDuplicatedSearchItems(searches: TiktokVideoSearch[]): FieldIssue[] {
  const items = searches.map(({ item }) => item)

  return listRepeatedPositions(items).map((position) => ({
    field: `tiktokPages.searches[${position}].item`,
    code: TiktokRoundRule.DUPLICATED_SEARCH_ITEM,
    variables: [String(items[position])],
  }))
}

function checkDuplicatedInsideVideos(insideVideos: TiktokInsideVideo[]): FieldIssue[] {
  const items = insideVideos.map(({ item }) => item)
  const videoIds = insideVideos.map(({ videoId }) => videoId)
  const repeatedItems = listRepeatedPositions(items).map((position) => ({
    field: `tiktokPages.insideVideos[${position}].item`,
    code: TiktokRoundRule.DUPLICATED_INSIDE_VIDEO_ITEM,
    variables: [String(items[position])],
  }))
  const repeatedVideos = listRepeatedPositions(videoIds).map((position) => ({
    field: `tiktokPages.insideVideos[${position}].videoId`,
    code: TiktokRoundRule.DUPLICATED_INSIDE_VIDEO,
    variables: [videoIds[position]],
  }))

  return [...repeatedItems, ...repeatedVideos]
}

function checkInsideVideosSeen({ pages, posts, insideVideos }: TiktokPagesStudy): FieldIssue[] {
  const savedItems = new Set(pages.map((page) => page.item))

  return posts.flatMap(({ videoId, seenIn }, index) =>
    insideVideos
      .filter((video) => video.videoId === videoId)
      .filter(({ item }) => savedItems.has(item) && !seenIn.includes(item))
      .map(({ item }) => ({
        field: `tiktokPages.posts[${index}].seenIn`,
        code: TiktokRoundRule.INSIDE_VIDEO_NOT_SEEN,
        variables: [String(item)],
      })),
  )
}

function checkSearchBrands({ profiles, searches }: TiktokPagesStudy): FieldIssue[] {
  const profileBrands = listProfileBrands(profiles)
  const knownBrands = new Set(profileBrands.map(normalizeCompetitorName))

  if (knownBrands.size < BRAND_PROFILE_TOTAL) {
    return []
  }

  return searches.flatMap(({ brand }, index) =>
    brand === null || knownBrands.has(normalizeCompetitorName(brand))
      ? []
      : [
          {
            field: `tiktokPages.searches[${index}].brand`,
            code: TiktokRoundRule.UNKNOWN_SEARCH_BRAND,
            variables: [brand, profileBrands.join(', ')],
          },
        ],
  )
}

function checkSearchItemVideos({ pages, posts, searches }: TiktokPagesStudy): FieldIssue[] {
  const savedItems = new Set(pages.map((page) => page.item))

  return posts.flatMap(({ videoId, seenIn }, index) => {
    const listedItems = new Set(
      searches.filter((search) => search.videoIds.includes(videoId)).map((search) => search.item),
    )
    const seenWithoutVideo = seenIn.flatMap((item, position) =>
      isSearchItem(item) && savedItems.has(item) && !listedItems.has(item)
        ? [
            {
              field: `tiktokPages.posts[${index}].seenIn[${position}]`,
              code: TiktokRoundRule.SEEN_ITEM_WITHOUT_SEARCH_VIDEO,
              variables: [String(item)],
            },
          ]
        : [],
    )
    const listedButNotSeen = [...listedItems]
      .filter((item) => savedItems.has(item) && !seenIn.includes(item))
      .map((item) => ({
        field: `tiktokPages.posts[${index}].seenIn`,
        code: TiktokRoundRule.SEARCH_VIDEO_NOT_SEEN,
        variables: [String(item)],
      }))

    return [...seenWithoutVideo, ...listedButNotSeen]
  })
}

function isSearchItem(item: number) {
  return item >= FIRST_SEARCH_ITEM && item <= LAST_SEARCH_ITEM
}

function listProfileBrands(profiles: TiktokProfile[]): string[] {
  return profiles.flatMap(({ owner }) => ('brand' in owner ? [owner.brand] : []))
}

function listRepeatedPositions(keys: (string | number | null)[]): number[] {
  return keys.flatMap((key, position) =>
    key === null || keys.indexOf(key) === position ? [] : [position],
  )
}

function listProfilePosts(posts: TiktokPost[], { item, account }: TiktokProfile): TiktokPost[] {
  return posts.filter(
    (post) =>
      post.seenIn.includes(item) && post.account.toLowerCase() === account?.toLowerCase(),
  )
}

function listUnknownReferences<Id extends string | number>(
  references: Reference<Id>[],
  knownIds: Set<Id>,
): FieldIssue[] {
  return references
    .filter((reference) => !knownIds.has(reference.id))
    .map(({ field, id }) => ({
      field,
      code: TiktokRoundRule.UNKNOWN_REFERENCE,
      variables: [String(id)],
    }))
}
