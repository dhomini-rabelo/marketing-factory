import type { DetailField } from '@/pages/instagram/utils/post-detail-fields'

type PostDetailFieldListProps = {
  fields: DetailField[]
}

export function PostDetailFieldList({ fields }: PostDetailFieldListProps) {
  return (
    <dl className="grid grid-cols-[130px_minmax(0,1fr)] gap-x-3 gap-y-1.5 pb-3 text-[12.5px] max-md:grid-cols-[minmax(0,1fr)] max-md:gap-y-0">
      {fields.map((field) => (
        <div key={field.label} className="contents">
          <dt className="text-[11px] font-bold uppercase text-ink-3 max-md:pt-1.5">
            {field.label}
          </dt>
          <dd className="break-words">
            {field.value}
            {field.note && <span className="block text-[11px] text-ink-3">{field.note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
