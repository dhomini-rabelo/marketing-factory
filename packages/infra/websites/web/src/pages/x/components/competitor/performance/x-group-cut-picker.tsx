import { X_GROUP_CUTS, XGroupCut } from '@/pages/x/utils/x-groups'

type XGroupCutPickerProps = {
  cut: XGroupCut
  onSelect: (cut: XGroupCut) => void
}

export function XGroupCutPicker({ cut, onSelect }: XGroupCutPickerProps) {
  return (
    <div role="group" aria-label="Agrupar por" className="flex flex-wrap gap-1.5">
      {Object.values(XGroupCut).map((item) => (
        <button
          key={item}
          type="button"
          aria-pressed={item === cut}
          onClick={() => onSelect(item)}
          className="rounded-full border border-line px-3 py-1 text-[13px] focus-visible:outline-2 focus-visible:outline-brand aria-pressed:bg-brand-soft aria-pressed:font-semibold aria-pressed:text-brand-deep"
        >
          {X_GROUP_CUTS[item].label}
        </button>
      ))}
    </div>
  )
}
