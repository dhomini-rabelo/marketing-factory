export function XLoading() {
  return (
    <div role="status" aria-label="Carregando a pesquisa do X" className="mt-4 grid animate-pulse gap-3">
      <div className="h-10 w-2/3 rounded-2 bg-line" />
      <div className="h-24 rounded-3 bg-line" />
      <div className="h-48 rounded-3 bg-line" />
    </div>
  )
}
