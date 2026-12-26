import { useParams } from 'react-router'
import { HomeItem } from '@/layout/components/sidebar/components/home-item'
import { Logo } from '@/layout/components/sidebar/components/logo'
import { ProjectSelect } from '@/layout/components/sidebar/components/project-select/project-select'
import { SocialNetworksGroup } from '@/layout/components/sidebar/components/social-networks-group/social-networks-group'

export function Sidebar() {
  const { projectId } = useParams()

  return (
    <aside className="sticky top-0 flex h-screen flex-col gap-4.5 bg-brand-deep px-4 py-5.5 text-white">
      <Logo />
      <ProjectSelect />
      {projectId && (
        <nav aria-label="Projeto" className="-mx-1.5 grid min-h-0 flex-1 content-start gap-4.5 overflow-y-auto px-1.5">
          <HomeItem projectId={projectId} />
          <SocialNetworksGroup projectId={projectId} />
        </nav>
      )}
    </aside>
  )
}
