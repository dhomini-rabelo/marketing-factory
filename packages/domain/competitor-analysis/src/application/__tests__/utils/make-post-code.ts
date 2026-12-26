const INSTAGRAM_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const INSTAGRAM_EPOCH_MILLISECONDS = 1314220021721n
const TIMESTAMP_SHIFT = 23n
const CODE_LENGTH = 11

export function makePostCode(publishedAt: string, sequence = 0): string {
  const elapsed = BigInt(Date.parse(publishedAt)) - INSTAGRAM_EPOCH_MILLISECONDS
  let id = (elapsed << TIMESTAMP_SHIFT) + BigInt(sequence)
  let code = ''

  while (code.length < CODE_LENGTH) {
    code = INSTAGRAM_ALPHABET[Number(id % 64n)] + code
    id /= 64n
  }

  return code
}
