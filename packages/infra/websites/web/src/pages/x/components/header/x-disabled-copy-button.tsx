type XDisabledCopyButtonProps = {
  label: string
}

export function XDisabledCopyButton({ label }: XDisabledCopyButtonProps) {
  return (
    <button
      type="button"
      disabled
      className="cursor-not-allowed justify-self-start rounded-2 bg-[#d9d9d6] px-4 py-2 text-sm font-bold text-ink-3"
    >
      {label}
    </button>
  )
}
