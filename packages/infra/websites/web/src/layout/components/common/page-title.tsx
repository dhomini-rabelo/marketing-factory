type PageTitleProps = {
  channelName: string
}

export function PageTitle({ channelName }: PageTitleProps) {
  return (
    <div className="grid gap-3 px-9 pt-5">
      <p className="text-[13px] text-ink-3">Redes sociais / {channelName}</p>
      <h1 className="font-brand text-[34px] font-extrabold leading-none tracking-[-0.03em]">{channelName}</h1>
    </div>
  )
}
