export function stripFirstHeading(body: string): string {
  return body.replace(/^\s*# .*(\r?\n|$)/, '')
}
