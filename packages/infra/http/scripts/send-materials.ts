import { sendJson } from './send-json'
import { toMaterialBatches } from './utils/to-material-batches'

type Payload = { apiUrl: string; projectId: string; research: string; items: unknown[] }

export async function sendMaterials({ apiUrl, projectId, research, items }: Payload) {
  for (const batch of toMaterialBatches(items)) {
    await sendJson(apiUrl, 'PUT', `/projects/${projectId}/research-materials/${research}`, { items: batch })
  }
}
