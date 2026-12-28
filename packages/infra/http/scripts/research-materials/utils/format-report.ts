import type { importMaterials } from '../import-materials'

export function formatReport(report: Awaited<ReturnType<typeof importMaterials>>) {
  return [
    ...report.kinds.map(
      ({ label, added, alreadySaved }) => `${label}: ${added} novos, ${alreadySaved} já estavam`,
    ),
    ...report.readings.map(
      ({ research, withheld, emptyRows }) => `${research}: ${withheld} retidos, ${emptyRows} linhas vazias`,
    ),
    `Total: ${report.added} novos, ${report.alreadySaved} já estavam`,
  ].join('\n')
}
