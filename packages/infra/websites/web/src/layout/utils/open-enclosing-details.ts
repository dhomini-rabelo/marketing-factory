export function openEnclosingDetails(element: Element) {
  let details = element.closest('details')

  while (details) {
    details.open = true
    details = details.parentElement?.closest('details') ?? null
  }
}
