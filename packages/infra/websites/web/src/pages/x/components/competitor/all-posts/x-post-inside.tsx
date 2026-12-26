import { type XCompetitor, XStage } from '@/api/models/x'
import type { XPost } from '@/api/models/x-competitor'
import { XReason } from '@/pages/x/components/common/x-reason'
import { useXNavigation } from '@/pages/x/contexts/x-navigation-context'
import { useXRound } from '@/pages/x/contexts/x-round-context'
import { buildXPostFocusKey } from '@/pages/x/utils/x-focus-key'
import { buildXCompanyDestination } from '@/pages/x/utils/x-destination'

type XPostInsideProps = {
  competitor: XCompetitor
  post: XPost
}

export function XPostInside({ competitor, post }: XPostInsideProps) {
  const { indicators } = useXRound()
  const { goTo } = useXNavigation()
  const indicator = indicators?.posts.find((item) => item.url === post.url)

  if (post.opened) {
    return (
      <button
        type="button"
        onClick={() =>
          goTo(
            buildXCompanyDestination(competitor.name, 'published'),
            buildXPostFocusKey(post.url),
          )
        }
        className="justify-self-start font-semibold text-brand underline"
      >
        Ver o post por dentro
      </button>
    )
  }

  if (indicator && !indicator.amongStrongest) {
    return <p>Não foi aberto: ficou fora dos 12 mais fortes</p>
  }

  return (
    <div>
      <p>Não foi aberto</p>
      <XReason
        field="posts"
        stage={competitor.stages[XStage.INSIDE]}
        limits={competitor.limits}
      />
    </div>
  )
}
