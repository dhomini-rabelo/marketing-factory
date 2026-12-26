const BLOCK_START_PATTERN = /^(#{1,6} |\||<!--|>|- |\d+\. |```)/

export function startsBlock(line: string): boolean {
  return BLOCK_START_PATTERN.test(line)
}
