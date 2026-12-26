import type { MarketCompetitorsChapter } from '@/api/models/market-research'
import { PROFILE_FIELDS } from '@/pages/project-home/components/chapters/competitors/profile-fields'
import { EvidenceList } from '@/layout/components/research/evidence-list'

export function ProfileDetail({ profile }: { profile: MarketCompetitorsChapter['profiles'][number] }) {
  return (
    <dl className="grid gap-3 pt-1">
      {PROFILE_FIELDS.map((field) => (
        <div key={field.key} className="grid gap-1.5 border-t border-line pt-2">
          <dt className="text-[11px] font-bold uppercase text-ink-3">{field.label}</dt>
          <dd className="grid gap-1.5">
            <p className="font-semibold">{profile[field.key].text}</p>
            <EvidenceList evidences={profile[field.key].evidences} />
          </dd>
        </div>
      ))}
    </dl>
  )
}
