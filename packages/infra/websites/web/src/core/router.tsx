import { lazy } from 'react'
import { createBrowserRouter } from 'react-router'
import { AppShell } from '@/layout/components/common/app-shell'

const HomePage = lazy(() => import('@/pages/home/page').then((module) => ({ default: module.HomePage })))
const RedditPage = lazy(() => import('@/pages/reddit/page').then((module) => ({ default: module.RedditPage })))
const NewProjectPage = lazy(() =>
  import('@/pages/new-project/page').then((module) => ({ default: module.NewProjectPage })),
)
const ProjectHomePage = lazy(() =>
  import('@/pages/project-home/page').then((module) => ({ default: module.ProjectHomePage })),
)
const ChannelPage = lazy(() =>
  import('@/pages/channel/page').then((module) => ({ default: module.ChannelPage })),
)
const InstagramPage = lazy(() =>
  import('@/pages/instagram/page').then((module) => ({ default: module.InstagramPage })),
)
const InstagramBrandPage = lazy(() =>
  import('@/pages/instagram-brand/page').then((module) => ({ default: module.InstagramBrandPage })),
)
const SeoPage = lazy(() => import('@/pages/seo/page').then((module) => ({ default: module.SeoPage })))
const XPage = lazy(() => import('@/pages/x/page').then((module) => ({ default: module.XPage })))
const LinkedinChannelPage = lazy(() =>
  import('@/pages/channel/linkedin/linkedin-page').then((module) => ({ default: module.LinkedinChannelPage })),
)
const TiktokChannelPage = lazy(() =>
  import('@/pages/channel/tiktok/tiktok-page').then((module) => ({ default: module.TiktokChannelPage })),
)
const YoutubePage = lazy(() => import('@/pages/youtube/page').then((module) => ({ default: module.YoutubePage })))
const SearchPerformancePage = lazy(() =>
  import('@/pages/search-performance/page').then((module) => ({ default: module.SearchPerformancePage })),
)

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <HomePage /> },
      { path: '/projects/new', element: <NewProjectPage /> },
      { path: '/projects/:projectId', element: <ProjectHomePage /> },
      { path: '/projects/:projectId/channels/seo/:tab?', element: <SeoPage /> },
      { path: '/projects/:projectId/channels/youtube/:tab?', element: <YoutubePage /> },
      { path: '/projects/:projectId/channels/x/:tab?', element: <XPage /> },
      { path: '/projects/:projectId/channels/linkedin/:tab?', element: <LinkedinChannelPage /> },
      { path: '/projects/:projectId/channels/tiktok/:tab?', element: <TiktokChannelPage /> },
      { path: '/projects/:projectId/channels/instagram/:tab?', element: <InstagramPage /> },
      { path: '/projects/:projectId/channels/instagram/brands/:competitorId', element: <InstagramBrandPage /> },
      { path: '/projects/:projectId/channels/:channel', element: <ChannelPage /> },
      { path: '/projects/:projectId/competitors', element: <ProjectHomePage /> },
      { path: '/projects/:projectId/pesquisa-avancada', element: <ProjectHomePage /> },
      { path: '/projects/:projectId/channels/reddit/:tab?', element: <RedditPage /> },
      { path: '/projects/:projectId/search-performance', element: <SearchPerformancePage /> },
    ],
  },
])
