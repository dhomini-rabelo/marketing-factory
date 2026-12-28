import type { importMaterials } from '../import-materials'

export function formatReport(report: Awaited<ReturnType<typeof importMaterials>>) {
  return [
    ...report.kinds.map(
      ({ label, added, alreadySaved }) => `${label}: ${added} novos, ${alreadySaved} já estavam`,
    ),
    ...report.readings.map(
      ({ research, withheld, withheldCopies, emptyRows }) =>
        `${research}: ${withheld} retidos, ${withheldCopies} textos copiados de comentário retido, ` +
        `${emptyRows} linhas vazias`,
    ),
    `Total: ${report.added} novos, ${report.alreadySaved} já estavam`,
  ].join('\n')
}
