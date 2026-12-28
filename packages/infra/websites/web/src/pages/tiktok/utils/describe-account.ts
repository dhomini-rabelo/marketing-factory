export function describeAccount(account: string): string {
  return `@${account.replace(/^@/, '')}`
}
