import { useId } from 'react'
import { useParams } from 'react-router'
import { CompetitorsSection } from '@/layout/components/sidebar/components/competitors-section/competitors-section'
import { InitialResearchSection } from '@/layout/components/sidebar/components/initial-research-section/initial-research-section'
import { Logo } from '@/layout/components/sidebar/components/logo'
import { ProjectSelect } from '@/layout/components/sidebar/components/project-select/project-select'
import { useNarrowMenu } from '@/layout/components/sidebar/hooks/use-narrow-menu'
import { cn } from '@/layout/utils/styles'

export function Sidebar() {
  const { projectId } = useParams()
  const { state, actions } = useNarrowMenu()
  const navId = useId()

  return (
    <aside className="sticky top-0 flex h-screen flex-col gap-4.5 bg-brand-deep px-4 py-5.5 text-white max-[861px]:static max-[861px]:h-auto max-[861px]:flex-row max-[861px]:flex-wrap max-[861px]:items-center max-[861px]:gap-2.5 max-[861px]:px-4 max-[861px]:py-3">
      <Logo />
      <div className="max-[861px]:ml-auto max-[861px]:w-48">
        <ProjectSelect />
      </div>
      {projectId && (
        <>
          <button
            ref={state.buttonRef}
            type="button"
            aria-expanded={state.isOpen}
            aria-controls={navId}
            onClick={actions.toggle}
            className="rounded-2 bg-white/10 px-3 py-2 text-[13.5px] font-bold min-[861px]:hidden"
          >
            Menu
          </button>
          <nav
            id={navId}
            aria-label="Projeto"
            className={cn(
              '-mx-1.5 grid min-h-0 flex-1 content-start gap-4.5 overflow-y-auto px-1.5 max-[861px]:basis-full',
              !state.isOpen && 'max-[861px]:hidden',
            )}
          >
            <CompetitorsSection projectId={projectId} />
            <InitialResearchSection projectId={projectId} />
          </nav>
        </>
      )}
    </aside>
  )
}
