import { PostCalendarPromptCard } from '@/pages/seo/components/post-calendar/post-calendar-prompt-card'
import { POST_CALENDAR_STEPS } from '@/pages/seo/utils/post-calendar-steps'

type PostCalendarEmptyProps = {
  projectId: string
}

export function PostCalendarEmpty({ projectId }: PostCalendarEmptyProps) {
  return (
    <div className="grid gap-3">
      <div className="grid gap-2 rounded-2 border border-dashed border-line bg-bg p-3.5">
        <p className="text-[13px] font-semibold">Nenhum calendário de posts gravado ainda</p>
        <ol className="grid gap-1.5">
          {POST_CALENDAR_STEPS.map((step, position) => (
            <li key={step} className="flex items-start gap-2 text-[12.5px] text-ink-2">
              <span className="grid size-5 flex-none place-items-center rounded-full bg-brand-deep text-[11px] font-bold text-white">
                {position + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <PostCalendarPromptCard projectId={projectId} title="Gerar o calendário de posts" variant="primary" />
    </div>
  )
}
