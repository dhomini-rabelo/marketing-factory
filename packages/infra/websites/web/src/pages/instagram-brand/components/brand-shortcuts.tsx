import { scrollToSection } from '@/pages/instagram/utils/scroll-to-section'
import { BRAND_SHEET_SECTIONS } from '@/pages/instagram-brand/utils/brand-sheet-sections'

export function BrandShortcuts() {
  return (
    <nav
      aria-label="Atalhos da ficha"
      className="sticky top-0 z-20 -mx-9 flex h-12 items-stretch gap-3 overflow-x-auto border-b border-line bg-bg px-9 shadow-1"
    >
      <span className="flex items-center whitespace-nowrap text-[11px] font-bold uppercase text-ink-3">Ir para</span>
      {Object.values(BRAND_SHEET_SECTIONS).map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className="whitespace-nowrap px-2 text-[12.5px] font-semibold text-ink-3 hover:text-ink"
          onClick={() => scrollToSection(id)}
        >
          {label}
        </button>
      ))}
    </nav>
  )
}
