import { describePagesWithoutFacts } from '@/pages/instagram/utils/external-page-labels'

type QuestionPagesWithoutFactsProps = {
  count: number
}

export function QuestionPagesWithoutFacts({ count }: QuestionPagesWithoutFactsProps) {
  return <p className="text-[12.5px] text-ink-2">{describePagesWithoutFacts(count)}</p>
}
