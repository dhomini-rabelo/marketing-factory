type SeoSectionNavProps = {
  sections: { id: string; label: string }[]
}

export function SeoSectionNav({ sections }: SeoSectionNavProps) {
  return (
    <nav aria-label="Seções de SEO" className="sticky top-0 z-20 -mx-9 border-b border-line bg-bg/95 px-9 py-2.5 backdrop-blur">
      <ul className="flex flex-wrap gap-1.5">
        {sections.map((section, index) => (
          <li key={section.id}>
            <a
              href={`#${section.id}`}
              className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-[13px] font-semibold text-ink-2 shadow-1 hover:text-brand-deep"
            >
              <span className="text-[11px] font-bold tabular-nums text-ink-3">{index + 1}</span>
              {section.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
