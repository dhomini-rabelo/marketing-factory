import { StateMessage } from '@/pages/channel/linkedin/components/state-message'

export function LinkedinPostsNotSaved() {
  return (
    <section aria-label="Pesquisa por concorrente" className="grid gap-1">
      <StateMessage state="posts-nao-gravados" tone="neutral">
        Os posts dos concorrentes não foram gravados nesta coleta.
      </StateMessage>
    </section>
  )
}
