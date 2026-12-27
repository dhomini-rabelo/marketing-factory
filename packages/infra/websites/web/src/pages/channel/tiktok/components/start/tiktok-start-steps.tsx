import { TIKTOK_START_STEPS } from '@/pages/channel/tiktok/utils/tiktok-start'

export function TiktokStartSteps() {
  return (
    <ol className="flex flex-wrap items-center gap-x-6 gap-y-2">
      {TIKTOK_START_STEPS.map((step, position) => (
        <li key={step} className="flex items-center gap-2 text-[13.5px] text-ink-2">
          <span
            aria-hidden="true"
            className="grid size-5 flex-none place-items-center rounded-full bg-brand-deep text-[11px] font-bold text-white"
          >
            {position + 1}
          </span>
          {step}
        </li>
      ))}
    </ol>
  )
}
