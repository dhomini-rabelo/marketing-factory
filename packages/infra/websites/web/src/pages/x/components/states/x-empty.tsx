import { buildEmptyResearchText } from '@/layout/utils/research/build-empty-research-text'

export function XEmpty() {
  return <p className="mt-5 text-[13.5px] text-ink-2">{buildEmptyResearchText('do X')}</p>
}
