export function AnalysisAssumptions({ assumptions }: { assumptions: string[] }) {
  return (
    <details className="rounded-3 bg-card p-3 text-[12.5px] shadow-1">
      <summary className="cursor-pointer font-bold">{assumptions.length} premissas desta análise</summary>
      <ul className="mt-2 grid list-disc gap-1 pl-5 text-ink-2">
        {assumptions.map((assumption) => (
          <li key={assumption} className="whitespace-pre-line">
            {assumption}
          </li>
        ))}
      </ul>
    </details>
  )
}
