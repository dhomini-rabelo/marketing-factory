import { ImportRefusal } from './import-refusal'

export function refuseInexactNumbers(content: string, position: string) {
  JSON.parse(content, (_, value) => {
    if (typeof value === 'number' && Math.abs(value) > Number.MAX_SAFE_INTEGER) {
      throw new ImportRefusal(`${position}: número grande demais para ser lido sem perder dígitos`)
    }

    return value
  })
}
