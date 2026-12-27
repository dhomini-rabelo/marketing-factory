export function buildInstagramCommentsExample({ readDate }: { readDate: string }) {
  return {
    readAt: `${readDate}T10:20:00-03:00`,
    comments: [
      {
        number: 1,
        text: 'qual ferramenta grava a reunião?',
        kind: 'question',
        subject: 'gravação da reunião',
        toolMentioned: null,
      },
      {
        number: 2,
        text: 'uso o Fathom e a ata sai pronta',
        kind: 'usage',
        subject: null,
        toolMentioned: 'Fathom',
      },
    ],
    notMeasured: {},
  }
}
