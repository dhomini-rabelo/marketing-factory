import type { CompetitorsChapter } from '@/api/models/youtube-research-chapters'
import { ProfileDetail } from '@/pages/youtube/components/chapters/competitors/profile-detail'
import { DataTable } from '@/pages/youtube/components/study/data-table'
import { ExpandableRow } from '@/pages/youtube/components/study/expandable-row'
import { NOT_FOUND_TEXT } from '@/pages/youtube/utils/study-labels'

export function ProfileTable({ profiles }: { profiles: CompetitorsChapter['profiles'] }) {
  return (
    <div className="rounded-3 bg-card p-3 shadow-1">
      {profiles.length === 0 ? (
        <p className="text-[12.5px] font-semibold text-attention">Posição de cada um: {NOT_FOUND_TEXT}</p>
      ) : (
        <DataTable label="Posição de cada um" columns={['Marca', 'Promessa', 'Para quem', 'Preço', 'Detalhe']} hasActionColumn>
          {profiles.map((profile) => (
            <ExpandableRow key={profile.brand} actionLabel="detalhe" cells={[profile.brand, profile.promise.text, profile.audience.text, profile.pricing.text]}>
              <ProfileDetail profile={profile} />
            </ExpandableRow>
          ))}
        </DataTable>
      )}
    </div>
  )
}
