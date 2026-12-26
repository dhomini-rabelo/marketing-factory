import { NotMeasured } from '@/pages/seo/components/overview/not-measured'

type TopicVideoValueProps = {
  name: string
  value: number | null
  format: (value: number) => string
  reason: string
}

export function TopicVideoValue({ name, value, format, reason }: TopicVideoValueProps) {
  return (
    <p className="text-[12px] text-ink-2">
      {value === null ? (
        <>
          {name}: <NotMeasured reason={reason} />
        </>
      ) : (
        format(value)
      )}
    </p>
  )
}
