export function buildRetryLabel(isRetrying: boolean) {
  return isRetrying ? 'Tentando de novo…' : 'Tentar de novo'
}
