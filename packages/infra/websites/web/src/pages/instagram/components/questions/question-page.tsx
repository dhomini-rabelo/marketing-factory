import type { InstagramExternalPage } from '@/api/models/instagram'
import { QuestionPageFact } from '@/pages/instagram/components/questions/question-page-fact'

type QuestionPageProps = {
  page: InstagramExternalPage
}

export function QuestionPage({ page }: QuestionPageProps) {
  return (
    <li className="grid min-w-0 gap-2 rounded-3 border border-line p-3">
      {page.facts.map((fact) => (
        <QuestionPageFact key={fact.id} fact={fact} notMeasured={page.notMeasured} />
      ))}
      <a
        href={page.url}
        target="_blank"
        rel="noopener noreferrer"
        className="justify-self-start break-all text-[11.5px] font-semibold text-brand"
      >
        {page.publisher ?? page.url} ↗
      </a>
    </li>
  )
}
