import { ProjectHomeTabContent } from '@/pages/project-home/components/project-home-tab-content'
import { ProjectHomeTabs } from '@/pages/project-home/components/project-home-tabs'

export function ProjectHomePage() {
  return (
    <div>
      <div className="grid gap-3 px-9 pt-5">
        <p className="text-[13px] text-ink-3">Início</p>
        <ProjectHomeTabs />
      </div>
      <ProjectHomeTabContent />
    </div>
  )
}
