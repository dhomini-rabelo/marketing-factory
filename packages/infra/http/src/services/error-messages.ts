import {
  CompetitorAnalysisErrorCode,
  getTiktokRoundScript,
  TiktokEvidenceWarning,
  TiktokRoundRule,
} from '@domain/competitor-analysis'
import { FieldErrorCode, FieldIssue } from '@domain/projects'
import { SearchPerformanceErrorCode } from '@domain/search-performance'

const BODY_FIELD = 'body'
const BYTES_PER_MEGABYTE = 1024 * 1024
const FIRST_SCRIPT_QUERY_TOTAL = getTiktokRoundScript({}).queryTotal
const SECOND_SCRIPT_QUERY_TOTAL = getTiktokRoundScript({ scriptVersion: 2 }).queryTotal
const WHOLE_DOCUMENT_PATH_SEGMENTS = ['/channels/x/rounds/', '/channels/tiktok/rounds']

export type FieldIssueHttp = { field: string; code: string; message: string }

type TiktokRuleMessage = {
  code: 'TOO_MANY' | 'RULE_BROKEN' | 'INVALID_FORMAT'
  describeProblem: (variables: string[]) => string
}

const TIKTOK_RULE_MESSAGES: Record<TiktokRoundRule, TiktokRuleMessage> = {
  [TiktokRoundRule.DUPLICATED_QUERY]: {
    code: 'RULE_BROKEN',
    describeProblem: ([number]) => `repeats query ${number}, send one item per query number`,
  },
  [TiktokRoundRule.DUPLICATED_ID]: {
    code: 'RULE_BROKEN',
    describeProblem: ([id]) => `repeats the id ${id}, give each item of the list its own id`,
  },
  [TiktokRoundRule.DUPLICATED_FORMAT_TITLE]: {
    code: 'RULE_BROKEN',
    describeProblem: ([title]) =>
      `repeats the format title ${title}, give each suggested format its own title`,
  },
  [TiktokRoundRule.DUPLICATED_INSPIRATION_ID]: {
    code: 'RULE_BROKEN',
    describeProblem: ([id]) =>
      `repeats the id ${id}, content.ads, content.describedVideos, competitors.ads, creators.fromTool[].video and tiktokPages.posts[].videoId cannot share an id`,
  },
  [TiktokRoundRule.TOO_MANY_PAGES]: {
    code: 'TOO_MANY',
    describeProblem: ([limit]) =>
      `is above the limit of ${limit} web pages per round, remove the pages over the limit`,
  },
  [TiktokRoundRule.TOO_MANY_COMPETITOR_PAGES]: {
    code: 'TOO_MANY',
    describeProblem: ([competitor, limit]) =>
      `is above the limit of ${limit} web pages about ${competitor}, remove the pages over the limit`,
  },
  [TiktokRoundRule.TOO_MANY_SEARCHES]: {
    code: 'TOO_MANY',
    describeProblem: ([limit]) =>
      `is above the limit of ${limit} web searches per round, remove the searches over the limit`,
  },
  [TiktokRoundRule.PAGE_NOT_LISTED]: {
    code: 'RULE_BROKEN',
    describeProblem: ([url]) =>
      `${url} is not an opened page of web.pages, list it there with opened: true, or add "${TiktokEvidenceWarning.SEEN_ONLY_IN_SEARCH}" or "${TiktokEvidenceWarning.REUSED}" to the evidence warnings`,
  },
  [TiktokRoundRule.TOO_MANY_ADS]: {
    code: 'TOO_MANY',
    describeProblem: ([market, limit]) =>
      `is above the limit of ${limit} ads for the market ${market}, remove the ads over the limit`,
  },
  [TiktokRoundRule.TOO_MANY_COMPETITOR_ADS]: {
    code: 'TOO_MANY',
    describeProblem: ([advertiser, limit]) =>
      `is above the limit of ${limit} ads of ${advertiser}, remove the ads over the limit`,
  },
  [TiktokRoundRule.TOO_MANY_CROSS_READING_ROWS]: {
    code: 'TOO_MANY',
    describeProblem: ([market, limit]) =>
      `is above the limit of ${limit} cross reading rows for the market ${market}, remove the rows over the limit`,
  },
  [TiktokRoundRule.TOO_MANY_CREATORS]: {
    code: 'TOO_MANY',
    describeProblem: ([market, limit]) =>
      `is above the limit of ${limit} creators for the market ${market}, remove the creators over the limit`,
  },
  [TiktokRoundRule.CONFIRMED_CREATOR_NOT_OPENED]: {
    code: 'RULE_BROKEN',
    describeProblem: () =>
      'was seen only in search and cannot confirm a size, open the page and list it in web.pages with opened: true, or send confirmed: false',
  },
  [TiktokRoundRule.STUDY_NOT_OPENED]: {
    code: 'RULE_BROKEN',
    describeProblem: () =>
      'was not opened in this round, open the page and list it in web.pages with opened: true, send reused: true if the study was read in an earlier round, or remove the study',
  },
  [TiktokRoundRule.CONCLUSION_WITHOUT_SUPPORT]: {
    code: 'RULE_BROKEN',
    describeProblem: ([sources, minimum]) =>
      `has ${sources} supporting sources, use at least ${minimum} different pages or queries not seen only in search, or remove the conclusion`,
  },
  [TiktokRoundRule.CONCLUSION_WITH_EXAMPLE]: {
    code: 'RULE_BROKEN',
    describeProblem: () => 'is an example, which never supports a conclusion, remove it',
  },
  [TiktokRoundRule.CONCLUSION_ONLY_UNCONFIRMED]: {
    code: 'RULE_BROKEN',
    describeProblem: () =>
      'is supported only by accounts not confirmed, add a source outside them, confirm the account with proofUrl, or remove the conclusion',
  },
  [TiktokRoundRule.CONCLUSION_CERTAINTY_NOT_LOW]: {
    code: 'RULE_BROKEN',
    describeProblem: ([account]) =>
      `must be "baixa", the conclusion cites the unconfirmed account @${account}`,
  },
  [TiktokRoundRule.UNKNOWN_REFERENCE]: {
    code: 'RULE_BROKEN',
    describeProblem: ([id]) =>
      `points to ${id}, which does not exist in this round, use the id of an existing item`,
  },
  [TiktokRoundRule.UNKNOWN_FORMAT_TITLE]: {
    code: 'RULE_BROKEN',
    describeProblem: ([title]) =>
      `names the format ${title}, which is not suggested in this round, copy the title of an item of opportunities.formats`,
  },
  [TiktokRoundRule.BANNED_INSPIRATION]: {
    code: 'RULE_BROKEN',
    describeProblem: ([id]) => `points to the vetoed video ${id}, remove it from the inspirations`,
  },
  [TiktokRoundRule.QUERY_OUT_OF_SCRIPT]: {
    code: 'INVALID_FORMAT',
    describeProblem: ([queryTotal]) => {
      const problem = `must be at most ${queryTotal}`

      if (Number(queryTotal) !== FIRST_SCRIPT_QUERY_TOTAL) return problem

      return `${problem}, or send scriptVersion: 2 if the round followed the ${SECOND_SCRIPT_QUERY_TOTAL}-item script`
    },
  },
  [TiktokRoundRule.SCRIPT_VERSION_CHANGED]: {
    code: 'RULE_BROKEN',
    describeProblem: ([savedVersion]) => {
      const requirement = savedVersion ? `must stay ${savedVersion}` : 'must be left out'

      return `${requirement}, the script of a saved round does not change, send a new round instead`
    },
  },
  [TiktokRoundRule.PAGES_REQUIRED]: {
    code: 'RULE_BROKEN',
    describeProblem: () =>
      'is required with scriptVersion 2, send its five lists, empty when nothing was collected',
  },
  [TiktokRoundRule.PAGES_WITHOUT_SCRIPT]: {
    code: 'RULE_BROKEN',
    describeProblem: () => 'is only for scriptVersion 2, remove it or send scriptVersion 2',
  },
  [TiktokRoundRule.VIDEO_LINK_MISMATCH]: {
    code: 'INVALID_FORMAT',
    describeProblem: ([videoId]) =>
      `must be the full link of the video ${videoId}, the number in the link and in videoId must be the same`,
  },
  [TiktokRoundRule.VIDEO_ACCOUNT_MISMATCH]: {
    code: 'INVALID_FORMAT',
    describeProblem: ([account]) =>
      `must be ${account}, the account in the link of the post, or the link must be of this post`,
  },
  [TiktokRoundRule.IMPLAUSIBLE_VIDEO_DATE]: {
    code: 'RULE_BROKEN',
    describeProblem: () =>
      'gives a publication date before 2016 or after the latest reading of the pages in seenIn, copy the whole number from the link again and check readAt',
  },
  [TiktokRoundRule.DUPLICATED_VIDEO]: {
    code: 'RULE_BROKEN',
    describeProblem: ([videoId]) =>
      `repeats the video ${videoId}, keep one record per video, with every item in seenIn and the views of the latest reading`,
  },
  [TiktokRoundRule.PROFILE_ACCOUNT_MISMATCH]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item, foundAccounts]) =>
      `is not the account of any post seen in item ${item}, those posts are of ${foundAccounts}, write the account as in them or fix seenIn`,
  },
  [TiktokRoundRule.VIDEO_TOTAL_BELOW_POSTS]: {
    code: 'RULE_BROKEN',
    describeProblem: ([postCount, item]) =>
      `is lower than the number of posts of this account seen in item ${item}, which is ${postCount}, copy the total from the profile again or leave it out`,
  },
  [TiktokRoundRule.BRAND_MENTION_REQUIRED]: {
    code: 'RULE_BROKEN',
    describeProblem: ([brand, item]) =>
      `must say whether the post is about ${brand}, the brand searched in item ${item}, with about "yes", "no" or "unknown" and the reason`,
  },
  [TiktokRoundRule.UNKNOWN_SEARCH_BRAND]: {
    code: 'RULE_BROKEN',
    describeProblem: ([brand, profileBrands]) =>
      `is ${brand}, which is not a brand of profiles, write it as in profiles[].owner.brand: ${profileBrands}`,
  },
  [TiktokRoundRule.SEEN_ITEM_WITHOUT_SEARCH_VIDEO]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `says the post was seen in the search item ${item}, but no search of that item has it in videoIds, add it there or remove the item`,
  },
  [TiktokRoundRule.SEARCH_VIDEO_NOT_SEEN]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `must have the item ${item}, because a search of that item has the post in videoIds`,
  },
  [TiktokRoundRule.DUPLICATED_BRAND_MENTION]: {
    code: 'RULE_BROKEN',
    describeProblem: ([brand]) =>
      `repeats the brand ${brand}, keep a single annotation per brand in the post`,
  },
  [TiktokRoundRule.DUPLICATED_CREATOR_ITEM]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `repeats the item ${item}, keep a single creator profile per item of the script`,
  },
  [TiktokRoundRule.DUPLICATED_SEARCH_ITEM]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `repeats the item ${item}, keep a single search per item of the script`,
  },
  [TiktokRoundRule.DUPLICATED_INSIDE_VIDEO_ITEM]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `repeats the item ${item}, keep a single video seen inside per item of the script`,
  },
  [TiktokRoundRule.DUPLICATED_INSIDE_VIDEO]: {
    code: 'RULE_BROKEN',
    describeProblem: ([videoId]) =>
      `repeats the video ${videoId}, keep a single record of each video seen inside and use the other item for another video`,
  },
  [TiktokRoundRule.CATEGORY_SEARCH_WITH_BRAND]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `must be null, because item ${item} is a search of the category, a brand is searched in the items 7 to 18`,
  },
  [TiktokRoundRule.BRAND_SEARCH_WITHOUT_BRAND]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `must be the brand searched, because item ${item} is a search of a brand, the category is searched in the items 19 to 24`,
  },
  [TiktokRoundRule.INSIDE_VIDEO_NOT_SEEN]: {
    code: 'RULE_BROKEN',
    describeProblem: ([item]) =>
      `must have the item ${item}, because insideVideos has this post in that item`,
  },
  [TiktokRoundRule.DUPLICATED_BRAND_PROFILE]: {
    code: 'RULE_BROKEN',
    describeProblem: ([brand]) =>
      `repeats the profile of the brand ${brand}, keep a single profile per brand`,
  },
}

export function describeFieldIssue(issue: FieldIssue): FieldIssueHttp {
  return { field: issue.field, code: issue.code, message: buildFieldMessage(issue) }
}

export function describeFieldIssues(issues: FieldIssue[]): string {
  return `Invalid fields: ${issues.map((issue) => issue.field).join(', ')}`
}

export function describeTiktokRuleIssue(issue: FieldIssue): FieldIssueHttp {
  const { code, describeProblem } = TIKTOK_RULE_MESSAGES[issue.code as TiktokRoundRule]
  const message = `${issue.field} ${describeProblem(issue.variables ?? [])}`

  return { field: issue.field, code, message }
}

export function describeNotFound(code: string, variables?: string[]): string {
  const messages: Record<string, string> = {
    PROJECT_NOT_FOUND: 'Project not found',
    DOCUMENT_NOT_FOUND: 'Document not found',
    CALENDAR_POST_NOT_FOUND: `No post with date ${variables?.[0]} and title "${variables?.[1]}" in the calendar, copy both exactly as in the calendar table`,
    IMAGE_NOT_FOUND: `No image saved for the post with date ${variables?.[0]} and title "${variables?.[1]}" in slot ${variables?.[2]}`,
    CHANNEL_NOT_FOUND: `Channel not found, use one of: ${variables?.join(', ')}`,
    ANALYSIS_NOT_FOUND: 'Channel analysis not collected yet',
    COMPETITOR_NOT_FOUND: variables?.length
      ? `Competitor not found in the project list: ${variables[0]}. Use one of: ${variables[1]}`
      : 'Competitor not found in the project list',
    MARKET_RESEARCH_NOT_FOUND: 'Market research not saved yet',
    LINKEDIN_ANALYSIS_NOT_FOUND: 'LinkedIn analysis not saved yet',
    INSTAGRAM_COLLECTION_NOT_FOUND: 'Instagram collection not found',
    INSTAGRAM_POST_NOT_FOUND: 'Instagram post not found',
    SEO_ROUND_NOT_FOUND: 'SEO round not found',
    SEO_COMPETITOR_NOT_FOUND: 'Competitor has no data in this SEO round',
    SEARCH_SNAPSHOT_NOT_FOUND: 'Search snapshot not found',
    YOUTUBE_COLLECTION_NOT_FOUND: 'YouTube collection not recorded yet',
    YOUTUBE_RESEARCH_NOT_FOUND: 'YouTube research not collected yet',
    TIKTOK_ROUND_NOT_FOUND: 'TikTok round not found',
    X_ROUND_NOT_FOUND: 'X round not found',
    RESEARCH_MATERIAL_NOT_FOUND: 'Research material not found',
    X_COMPETITOR_NOT_FOUND: 'Competitor has no data in this X round',
  }

  return messages[code] ?? 'Resource not found'
}

export function describeMarketResearchChaptersMissing(missingChapters: string[]): string {
  return `The summary is saved last, save these chapters first: ${missingChapters.join(', ')}`
}

export function describeHomeMarketMismatch(savedHomeMarket: object): string {
  return `homeMarket differs from the chapters already saved, send exactly ${JSON.stringify(savedHomeMarket)}`
}

export function describeBodyTooLarge(path: string, limitInMegabytes: number): string {
  if (WHOLE_DOCUMENT_PATH_SEGMENTS.some((segment) => path.includes(segment))) {
    return `Request body is larger than ${limitInMegabytes} MB: nothing was saved. Shorten the texts as instructed and resend the whole document; do not split it`
  }

  return `Request body is larger than ${limitInMegabytes} MB, split the content into smaller parts`
}

export function describeNoActiveCompetitors(): string {
  return 'Approval needs at least one competitor not marked as incorrect'
}

function buildFieldMessage(issue: FieldIssue): string {
  const limit = issue.variables?.[0]

  if (issue.code === FieldErrorCode.REQUIRED) {
    return `${issue.field} is required`
  }

  if (issue.code === FieldErrorCode.TOO_LONG && issue.field === BODY_FIELD) {
    return `${issue.field} must have at most ${limit} characters, split the content into smaller documents`
  }

  if (issue.code === FieldErrorCode.TOO_LONG) {
    return `${issue.field} must have at most ${limit} characters`
  }

  if (issue.code === FieldErrorCode.TOO_LARGE) {
    return `${issue.field} must have at most ${Number(limit) / BYTES_PER_MEGABYTE} MB`
  }

  if (issue.code === FieldErrorCode.INVALID_OPTION && issue.variables?.length) {
    return `${issue.field} has an invalid option, use one of: ${issue.variables.join(', ')}`
  }

  if (issue.code === FieldErrorCode.INVALID_OPTION) {
    return `${issue.field} has an invalid option`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_URL) {
    return `${issue.field} must be an http or https link`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_SCORE) {
    return `${issue.field} must be an integer from 0 to 10`
  }

  if (issue.code === CompetitorAnalysisErrorCode.TOO_MANY_ITEMS) {
    return `${issue.field} must have at most ${limit} items`
  }

  if (issue.code === CompetitorAnalysisErrorCode.DUPLICATED_NAME) {
    return `${issue.field} is duplicated in the list`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_NUMBER) {
    return `${issue.field} must be a whole number inside the allowed range`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_DATE) {
    return `${issue.field} must be an existing date, in the expected format and inside the allowed period`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_POST_URL) {
    return `${issue.field} must be an x.com or twitter.com post link with /status/{number}`
  }

  if (issue.code === CompetitorAnalysisErrorCode.UNKNOWN_REFERENCE) {
    return `${issue.field} points to something that does not exist`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_TEXT) {
    return `${issue.field} has half an emoji or a broken character, rewrite the text`
  }

  if (issue.code === CompetitorAnalysisErrorCode.DUPLICATED_POST) {
    return `${issue.field} repeats a post already in the list`
  }

  if (issue.code === CompetitorAnalysisErrorCode.NOT_MEASURED_WITHOUT_REASON) {
    return `${issue.field} is empty, give the reason in notMeasured`
  }

  if (issue.code === CompetitorAnalysisErrorCode.REASON_FOR_MEASURED_FIELD) {
    return `${issue.field} has a value, remove its reason from notMeasured`
  }

  if (issue.code === CompetitorAnalysisErrorCode.COMPETITOR_ACCOUNT_IS_NOT_CREATOR) {
    return `${issue.field} is a competitor account, a brand is not saved as a creator`
  }

  if (issue.code === CompetitorAnalysisErrorCode.PERSON_HANDLE_NOT_ALLOWED) {
    return `${issue.field} must not have an e-mail or an @ handle, write it without them`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_HANDLE) {
    return `${issue.field} must have at most 30 letters, numbers, dots or underscores`
  }

  if (issue.code === CompetitorAnalysisErrorCode.SOURCE_NOT_IN_COLLECTION) {
    return `${issue.field} is not in this collection, a profile also needs saved followers`
  }

  if (issue.code === CompetitorAnalysisErrorCode.INVALID_COUNT) {
    return `${issue.field} is not a valid count, keep group inside total without repetition`
  }

  if (issue.code === CompetitorAnalysisErrorCode.COUNT_DOES_NOT_MATCH) {
    return `${issue.field} writes "${limit}" and no sent count or cited fact has it`
  }

  if (issue.code === CompetitorAnalysisErrorCode.CERTAINTY_ABOVE_SOURCES) {
    return `${issue.field} is above what the sources allow, one owner only allows low`
  }

  if (issue.code === CompetitorAnalysisErrorCode.VALUE_NOT_ALLOWED) {
    return `${issue.field} must be null here`
  }

  if (issue.code === FieldErrorCode.INVALID_TITLE) {
    return `${issue.field} must contain letters or numbers`
  }

  if (issue.code === SearchPerformanceErrorCode.NEGATIVE_NUMBER) {
    return `${issue.field} must not be negative`
  }

  if (issue.code === SearchPerformanceErrorCode.CLICKS_ABOVE_IMPRESSIONS) {
    return `${issue.field} must not be greater than impressions`
  }

  if (issue.code === SearchPerformanceErrorCode.POSITION_BELOW_ONE) {
    return `${issue.field} must be at least 1 when there are impressions`
  }

  if (issue.code === SearchPerformanceErrorCode.CTR_OUT_OF_RANGE) {
    return `${issue.field} must be a percentage from 0 to 100`
  }

  if (issue.code === SearchPerformanceErrorCode.END_BEFORE_START) {
    return `${issue.field} must not be before periodStart`
  }

  if (issue.code === SearchPerformanceErrorCode.END_AFTER_COLLECTION) {
    return `${issue.field} must not be after collectedAt`
  }

  if (issue.code === SearchPerformanceErrorCode.SUM_ABOVE_TOTAL) {
    return `${issue.field} is lower than the sum of the queries (${limit})`
  }

  if (issue.code === SearchPerformanceErrorCode.TOO_MANY_ROWS) {
    return `${issue.field} must have at most ${limit} rows, export from the Search Console screen, which stops at 1000`
  }

  return `${issue.field} is invalid`
}
