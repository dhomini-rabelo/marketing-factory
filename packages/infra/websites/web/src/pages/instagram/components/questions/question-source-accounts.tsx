import type { InstagramAnswerSources } from '@/api/models/instagram'
import { QuestionSourceLink } from '@/pages/instagram/components/questions/question-source-link'
import { formatAmount, formatDate } from '@/pages/instagram/utils/format'

type QuestionSourceAccountsProps = {
  sources: InstagramAnswerSources
}

export function QuestionSourceAccounts({ sources }: QuestionSourceAccountsProps) {
  const { creators, profiles, comments } = sources

  if (creators.length + profiles.length + comments.length === 0) return null

  return (
    <ul className="grid gap-0.5 text-[11.5px] text-ink-3">
      {profiles.map((profile) => (
        <li key={profile.handle}>
          <QuestionSourceLink url={profile.link} label={`perfil ${profile.handle}`} />
          {` · ${formatAmount({ value: profile.followers, singular: 'seguidor', plural: 'seguidores' })}, lido em ${formatDate(profile.followersReadAt)}`}
        </li>
      ))}
      {creators.map((creator) => (
        <li key={creator.handle}>
          <QuestionSourceLink url={creator.link} label={`criador ${creator.handle}`} />
        </li>
      ))}
      {comments.map((comment) => (
        <li key={`${comment.postCode}-${comment.number}`}>
          <QuestionSourceLink
            url={comment.link}
            label={`comentário ${comment.number} do post ${comment.postCode}`}
          />
        </li>
      ))}
    </ul>
  )
}
