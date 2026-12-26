import { Navigate, useLocation, useParams } from 'react-router'
import { buildSeoPageTabPath } from '@/pages/seo/utils/seo-page-tabs'

export function SearchPerformancePage() {
  const { projectId = '' } = useParams()
  const location = useLocation()

  return (
    <Navigate
      replace
      to={{
        pathname: buildSeoPageTabPath(projectId, 'site-no-google'),
        search: location.search,
      }}
    />
  )
}
