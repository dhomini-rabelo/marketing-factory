import { X_EMPTY_CARD_CLASS_NAME } from '@/pages/x/components/competitor/x-table-class-names'
import { XTableCard } from '@/pages/x/components/common/x-table-card'
import type { XCompetitor } from '@/api/models/x'
import type { XRoleType } from '@/api/models/x-competitor'
import { DataTable } from '@/layout/components/research/data-table'
import { XPeoplePart } from '@/pages/x/components/chapters/people/x-people-part'
import {
  countXPostThemes,
  listXWorkPosts,
  X_ROLE_LABELS,
  X_UNCHECKED_ROLE,
} from '@/pages/x/utils/x-people'

type XPeopleThemesProps = {
  competitors: XCompetitor[]
}

const NO_THEME = 'sem tema'

export function XPeopleThemes({ competitors }: XPeopleThemesProps) {
  const posts = competitors.flatMap((competitor) =>
    competitor.representatives.flatMap((person) =>
      listXWorkPosts(person).map((post) => ({
        role: person.roleType,
        theme: post.theme ?? NO_THEME,
      })),
    ),
  )
  const themes = countXPostThemes(
    competitors.flatMap((competitor) =>
      competitor.representatives.flatMap(listXWorkPosts),
    ),
  ).map(([theme]) => theme)
  const hasUnthemed = posts.some((post) => post.theme === NO_THEME)
  const columns = hasUnthemed ? [...themes, NO_THEME] : themes
  const roles = [...new Set<XRoleType | null>(posts.map((post) => post.role))]

  return (
    <XPeoplePart part="themes" title="Sobre o que falam, por papel" note="Contagem de posts">
      {themes.length === 0 && (
        <p className={X_EMPTY_CARD_CLASS_NAME}>
          Nenhum post das pessoas tem tema classificado.
        </p>
      )}
      {themes.length > 0 && (
        <XTableCard>
          <DataTable label="Temas por papel" columns={['Papel', ...columns]}>
            {roles.map((role) => (
              <tr key={role ?? X_UNCHECKED_ROLE} className="border-t border-line align-top">
                <th scope="row" className="py-2 pr-2">
                  {role ? X_ROLE_LABELS[role] : X_UNCHECKED_ROLE}
                </th>
                {columns.map((theme) => (
                  <td key={theme} className="py-2 pr-2">
                    {posts.filter((post) => post.role === role && post.theme === theme).length}
                  </td>
                ))}
              </tr>
            ))}
          </DataTable>
        </XTableCard>
      )}
    </XPeoplePart>
  )
}
