export class ImportRefusal extends Error {}

export function describeFailure(error: unknown) {
  if (error instanceof ImportRefusal) {
    return error.message
  }

  if (!(error instanceof Error)) {
    return 'Falha desconhecida'
  }

  const { code } = error as { code?: unknown }
  const type = typeof code === 'string' ? `${error.name}, ${code}` : error.name

  return `Falha inesperada (${type}); a mensagem não é mostrada`
}
