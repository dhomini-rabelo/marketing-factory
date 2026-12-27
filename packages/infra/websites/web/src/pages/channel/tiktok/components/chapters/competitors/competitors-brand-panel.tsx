import { useState } from 'react'
import { cn } from '@/layout/utils/styles'
import { CompetitorsBrandDetail } from '@/pages/channel/tiktok/components/chapters/competitors/competitors-brand-detail'
import type { BrandReading } from '@/pages/channel/tiktok/utils/brand-readings'

export function CompetitorsBrandPanel({ brands }: { brands: BrandReading[] }) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null)
  const selected =
    brands.find((brand) => brand.key === selectedKey) ??
    brands.find((brand) => brand.measured !== null) ??
    brands[0]

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3">
      <div role="group" aria-label="Escolher a marca" className="flex flex-wrap gap-1.5">
        {brands.map((option) => (
          <button
            key={option.key}
            type="button"
            aria-pressed={option.key === selected.key}
            className={cn(
              'rounded-full border px-3.5 py-1 text-[13px] font-bold',
              option.key === selected.key
                ? 'border-ink bg-ink text-card'
                : 'border-line bg-card text-ink-2 hover:border-brand',
            )}
            onClick={() => setSelectedKey(option.key)}
          >
            {option.brand}
          </button>
        ))}
      </div>
      <CompetitorsBrandDetail key={selected.key} brand={selected} />
    </div>
  )
}
