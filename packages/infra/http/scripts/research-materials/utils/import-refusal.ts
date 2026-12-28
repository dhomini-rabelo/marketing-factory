export class ImportRefusal extends Error {}

export function describeFailure(error: unknown) {
  if (error instanceof SyntaxError) {
    return 'Há um JSON inválido no manifesto ou numa origem (o trecho não é mostrado)'
  }

  return error instanceof Error ? error.message : 'Falha desconhecida'
}
