type XDisabledCopyButtonProps = {
  label: string
}

export function XDisabledCopyButton({ label }: XDisabledCopyButtonProps) {
  return (
    <button
      type="button"
      disabled
      className="w-full cursor-not-allowed rounded-2 bg-[#d9d9d6] p-[11px] text-sm font-bold text-ink-3"
    >
      {label}
    </button>
  )
}
