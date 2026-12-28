import cors from 'cors'
import express from 'express'
import { readEnv } from '@infra/http/config/env'
import { errorHandler } from '@infra/http/middlewares/error-handler'
import { getCalendarPostImage } from '@infra/http/routes/calendar/get-post-image'
import { listCalendarPosts } from '@infra/http/routes/calendar/list-calendar-posts'
import { markCalendarPost } from '@infra/http/routes/calendar/mark-calendar-post'
import { readPostImageBody } from '@infra/http/routes/calendar/read-post-image-body'
import { saveCalendarPostImage } from '@infra/http/routes/calendar/save-post-image'
import {
  parseJsonBody,
  parseTiktokDocumentBody,
  parseXDocumentBody,
} from '@infra/http/middlewares/parse-json-body'
import { getChannelAnalysis } from '@infra/http/routes/channel/get-channel-analysis'
import { getSeoScore } from '@infra/http/routes/channel/get-seo-score'
import { listChannels } from '@infra/http/routes/channel/list-channels'
import { saveChannelAnalysis } from '@infra/http/routes/channel/save-channel-analysis'
import { listCompetitors } from '@infra/http/routes/competitor/list-competitors'
import { markCompetitor } from '@infra/http/routes/competitor/mark-competitor'
import { saveCompetitors } from '@infra/http/routes/competitor/save-competitors'
import { setCompetitorsApproval } from '@infra/http/routes/competitor/set-competitors-approval'
import { getDocument } from '@infra/http/routes/document/get-document'
import { listDocuments } from '@infra/http/routes/document/list-documents'
import { saveDocument } from '@infra/http/routes/document/save-document'
import { listInstagramAnswers } from '@infra/http/routes/instagram/list-answers'
import { saveInstagramAnswer } from '@infra/http/routes/instagram/save-answer'
import { getInstagramSummary } from '@infra/http/routes/instagram/get-summary'
import { saveInstagramSummary } from '@infra/http/routes/instagram/save-summary'
import { getInstagramBrandSheet } from '@infra/http/routes/instagram/get-brand-sheet'
import { getInstagramCollection } from '@infra/http/routes/instagram/get-collection'
import { getInstagramLibrary } from '@infra/http/routes/instagram/get-library'
import { getInstagramComparisons } from '@infra/http/routes/instagram/get-comparisons'
import { getInstagramPost } from '@infra/http/routes/instagram/get-post'
import { listInstagramCollections } from '@infra/http/routes/instagram/list-collections'
import { listInstagramExternalPages } from '@infra/http/routes/instagram/list-external-pages'
import { listInstagramCreators } from '@infra/http/routes/instagram/list-creators'
import { listInstagramLinks } from '@infra/http/routes/instagram/list-links'
import { openInstagramCollection } from '@infra/http/routes/instagram/open-collection'
import { saveInstagramComments } from '@infra/http/routes/instagram/save-comments'
import { saveInstagramExternalPage } from '@infra/http/routes/instagram/save-external-page'
import { saveInstagramCreator } from '@infra/http/routes/instagram/save-creator'
import { saveInstagramPost } from '@infra/http/routes/instagram/save-post'
import { saveInstagramSession } from '@infra/http/routes/instagram/save-session'
import { getLinkedinAnalysis } from '@infra/http/routes/linkedin/get-linkedin-analysis'
import { getLinkedinCompetitor } from '@infra/http/routes/linkedin/get-linkedin-competitor'
import { listLinkedinCompetitors } from '@infra/http/routes/linkedin/list-linkedin-competitors'
import { saveLinkedinAnalysis } from '@infra/http/routes/linkedin/save-linkedin-analysis'
import { saveLinkedinCompetitor } from '@infra/http/routes/linkedin/save-linkedin-competitor'
import { createTiktokRound } from '@infra/http/routes/tiktok/create-tiktok-round'
import { getTiktokRound } from '@infra/http/routes/tiktok/get-tiktok-round'
import { listTiktokRounds } from '@infra/http/routes/tiktok/list-tiktok-rounds'
import { replaceTiktokRound } from '@infra/http/routes/tiktok/replace-tiktok-round'
import { createProject } from '@infra/http/routes/project/create-project'
import { getProject } from '@infra/http/routes/project/get-project'
import { listProjects } from '@infra/http/routes/project/list-projects'
import { updateProject } from '@infra/http/routes/project/update-project'
import { getMarketResearch } from '@infra/http/routes/market-research/get-market-research'
import { saveMarketResearchChapter } from '@infra/http/routes/market-research/save-market-research-chapter'
import { getSearchSnapshot } from '@infra/http/routes/search-snapshot/get-search-snapshot'
import { listSearchSnapshots } from '@infra/http/routes/search-snapshot/list-search-snapshots'
import { saveSearchSnapshot } from '@infra/http/routes/search-snapshot/save-search-snapshot'
import { createSeoRound } from '@infra/http/routes/seo/create-seo-round'
import { getSeoCompetitor } from '@infra/http/routes/seo/get-seo-competitor'
import { getSeoRound } from '@infra/http/routes/seo/get-seo-round'
import { listSeoRounds } from '@infra/http/routes/seo/list-seo-rounds'
import { saveSeoCompetitor } from '@infra/http/routes/seo/save-seo-competitor'
import { saveSeoDocument } from '@infra/http/routes/seo/save-seo-document'
import { countResearchMaterials } from '@infra/http/routes/research-material/count-research-materials'
import { getResearchMaterial } from '@infra/http/routes/research-material/get-research-material'
import { listResearchMaterials } from '@infra/http/routes/research-material/list-research-materials'
import { saveResearchMaterials } from '@infra/http/routes/research-material/save-research-materials'
import { getYoutubeCollection } from '@infra/http/routes/youtube-research/get-youtube-collection'
import { saveYoutubeCollection } from '@infra/http/routes/youtube-research/save-youtube-collection'
import { getYoutubeResearch } from '@infra/http/routes/youtube-research/get-youtube-research'
import { saveYoutubeResearch } from '@infra/http/routes/youtube-research/save-youtube-research'
import { createXRound } from '@infra/http/routes/x/create-x-round'
import { getXCompetitor } from '@infra/http/routes/x/get-x-competitor'
import { getXIndicators } from '@infra/http/routes/x/get-x-indicators'
import { getXRound } from '@infra/http/routes/x/get-x-round'
import { listXRounds } from '@infra/http/routes/x/list-x-rounds'
import { saveXCategory } from '@infra/http/routes/x/save-x-category'
import { saveXCompetitor } from '@infra/http/routes/x/save-x-competitor'
import { saveXCreators } from '@infra/http/routes/x/save-x-creators'
import { saveXSynthesis } from '@infra/http/routes/x/save-x-synthesis'

export const app = express()

app.use(cors({ origin: [readEnv().webOrigin] }))

app.put(
  '/projects/:id/channels/x/rounds/:roundId/competitors/:name',
  parseXDocumentBody,
  saveXCompetitor,
)
app.put('/projects/:id/channels/x/rounds/:roundId/creators', parseXDocumentBody, saveXCreators)
app.put('/projects/:id/channels/x/rounds/:roundId/category', parseXDocumentBody, saveXCategory)
app.put('/projects/:id/channels/x/rounds/:roundId/synthesis', parseXDocumentBody, saveXSynthesis)
app.post('/projects/:id/channels/tiktok/rounds', parseTiktokDocumentBody, createTiktokRound)
app.put(
  '/projects/:id/channels/tiktok/rounds/:roundId',
  parseTiktokDocumentBody,
  replaceTiktokRound,
)
app.put('/projects/:id/youtube-research', express.json({ limit: '5mb' }), saveYoutubeResearch)
app.use(parseJsonBody)

app.post('/projects', createProject)
app.get('/projects', listProjects)
app.get('/projects/:id', getProject)
app.put('/projects/:id', updateProject)
app.get('/projects/:id/documents', listDocuments)
app.get('/projects/:id/documents/:slug', getDocument)
app.put('/projects/:id/documents', saveDocument)
app.patch('/projects/:id/calendar/post-status', markCalendarPost)
app.get('/projects/:id/calendar/posts', listCalendarPosts)
app.post('/projects/:id/calendar/post-images', readPostImageBody, saveCalendarPostImage)
app.get('/projects/:id/calendar/post-images', getCalendarPostImage)

app.put('/projects/:id/channels/linkedin/competitors/:name', saveLinkedinCompetitor)
app.get('/projects/:id/channels/linkedin/competitors/:name', getLinkedinCompetitor)
app.get('/projects/:id/channels/linkedin/competitors', listLinkedinCompetitors)
app.put('/projects/:id/channels/linkedin/analysis', saveLinkedinAnalysis)
app.get('/projects/:id/channels/linkedin/analysis', getLinkedinAnalysis)
app.get('/projects/:id/channels/tiktok/rounds', listTiktokRounds)
app.get('/projects/:id/channels/tiktok/rounds/:roundId', getTiktokRound)
app.post('/projects/:id/channels/instagram/collections', openInstagramCollection)
app.get('/projects/:id/channels/instagram/collections', listInstagramCollections)
app.get('/projects/:id/channels/instagram/collections/:collectionId', getInstagramCollection)
app.put(
  '/projects/:id/channels/instagram/collections/:collectionId/steps/:step/sessions/:number',
  saveInstagramSession,
)
app.get('/projects/:id/channels/instagram/collections/:collectionId/links', listInstagramLinks)
app.put('/projects/:id/channels/instagram/collections/:collectionId/posts/:code', saveInstagramPost)
app.put(
  '/projects/:id/channels/instagram/collections/:collectionId/posts/:code/comments',
  saveInstagramComments,
)
app.put(
  '/projects/:id/channels/instagram/collections/:collectionId/creators/:handle',
  saveInstagramCreator,
)
app.get(
  '/projects/:id/channels/instagram/collections/:collectionId/creators',
  listInstagramCreators,
)
app.put(
  '/projects/:id/channels/instagram/collections/:collectionId/external-pages',
  saveInstagramExternalPage,
)
app.get(
  '/projects/:id/channels/instagram/collections/:collectionId/external-pages',
  listInstagramExternalPages,
)
app.put(
  '/projects/:id/channels/instagram/collections/:collectionId/answers/:questionId',
  saveInstagramAnswer,
)
app.get('/projects/:id/channels/instagram/collections/:collectionId/answers', listInstagramAnswers)
app.put('/projects/:id/channels/instagram/collections/:collectionId/summary', saveInstagramSummary)
app.get('/projects/:id/channels/instagram/collections/:collectionId/summary', getInstagramSummary)
app.get(
  '/projects/:id/channels/instagram/collections/:collectionId/competitors/:competitorId/sheet',
  getInstagramBrandSheet,
)
app.get('/projects/:id/channels/instagram/collections/:collectionId/library', getInstagramLibrary)
app.get(
  '/projects/:id/channels/instagram/collections/:collectionId/comparisons',
  getInstagramComparisons,
)
app.get('/projects/:id/channels/instagram/collections/:collectionId/posts/:code', getInstagramPost)
app.put('/projects/:id/channels/:channel', saveChannelAnalysis)
app.get('/projects/:id/channels', listChannels)
app.get('/projects/:id/channels/:channel', getChannelAnalysis)
app.get('/projects/:id/seo-score', getSeoScore)
app.put('/projects/:id/competitors', saveCompetitors)
app.get('/projects/:id/competitors', listCompetitors)
app.patch('/projects/:id/competitors/:competitorId', markCompetitor)
app.put('/projects/:id/competitors-approval', setCompetitorsApproval)

app.post('/projects/:id/seo/rounds', createSeoRound)
app.get('/projects/:id/seo/rounds', listSeoRounds)
app.get('/projects/:id/seo/rounds/:roundId', getSeoRound)
app.put('/projects/:id/seo/rounds/:roundId/competitors/:name', saveSeoCompetitor)
app.get('/projects/:id/seo/rounds/:roundId/competitors/:name', getSeoCompetitor)
app.post('/projects/:id/seo/rounds/:roundId/documents', saveSeoDocument)

app.post('/projects/:id/search-snapshots', saveSearchSnapshot)
app.get('/projects/:id/search-snapshots', listSearchSnapshots)
app.get('/projects/:id/search-snapshots/:snapshotId', getSearchSnapshot)
app.get('/projects/:id/youtube-research', getYoutubeResearch)
app.put('/projects/:id/youtube-research/collection', saveYoutubeCollection)
app.get('/projects/:id/youtube-research/collection', getYoutubeCollection)
app.put('/projects/:id/research-materials/:research', saveResearchMaterials)
app.get('/projects/:id/research-materials/:research', countResearchMaterials)
app.get('/projects/:id/research-materials/:research/items', listResearchMaterials)
app.get('/projects/:id/research-materials/:research/items/:materialId', getResearchMaterial)
app.put('/projects/:id/market-research/chapters/:chapterId', saveMarketResearchChapter)
app.get('/projects/:id/market-research', getMarketResearch)
app.post('/projects/:id/channels/x/rounds', createXRound)
app.get('/projects/:id/channels/x/rounds', listXRounds)
app.get('/projects/:id/channels/x/rounds/:roundId', getXRound)
app.get('/projects/:id/channels/x/rounds/:roundId/competitors/:name', getXCompetitor)
app.get('/projects/:id/channels/x/rounds/:roundId/indicators', getXIndicators)

app.use(errorHandler)
