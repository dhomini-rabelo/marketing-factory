import { Navigate, useLocation, useParams } from 'react-router'
import { SITE_ON_GOOGLE_ANCHOR } from '@/pages/seo/utils/seo-tab-sections'

export function SearchPerformancePage() {
  const { projectId = '' } = useParams()
  const location = useLocation()

  return (
    <Navigate
      replace
      to={{
        pathname: `/projects/${projectId}/channels/seo`,
        search: location.search,
        hash: `#${SITE_ON_GOOGLE_ANCHOR}`,
      }}
    />
  )
}
