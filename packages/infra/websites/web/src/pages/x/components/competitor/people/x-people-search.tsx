import type { XRepresentativeSearch } from '@/api/models/x-competitor'

type XPeopleSearchProps = {
  search: XRepresentativeSearch
}

export function XPeopleSearch({ search }: XPeopleSearchProps) {
  return (
    <div className="grid gap-1.5 [overflow-wrap:anywhere]">
      <p>Nenhuma pessoa com vínculo comprovado</p>
      {search.queries.length === 0 && <p>Buscas feitas: nenhuma</p>}
      {search.queries.length > 0 && (
        <ul aria-label="Buscas por pessoas" className="grid gap-1">
          {search.queries.map((query, index) => (
            <li key={index}>
              <code>{query}</code>
            </li>
          ))}
        </ul>
      )}
      <p>Perfis abertos: {search.profilesOpened}</p>
    </div>
  )
}
