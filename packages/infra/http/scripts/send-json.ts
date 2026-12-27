const FIRST_SERVER_ERROR_STATUS = 500

export class ApiRefusalError extends Error {}

export async function sendJson<Body>(apiUrl: string, method: string, path: string, body: unknown): Promise<Body> {
  const delivery = await deliverJson<Body>(apiUrl, method, path, body)

  return delivery.body
}

export async function deliverJson<Body>(
  apiUrl: string,
  method: string,
  path: string,
  body: unknown,
): Promise<{ status: number; body: Body }> {
  const response = await fetch(`${apiUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    const message = `${method} ${path} respondeu ${response.status}: ${await response.text()}`
    const isRefusal = response.status < FIRST_SERVER_ERROR_STATUS

    throw isRefusal ? new ApiRefusalError(message) : new Error(message)
  }
  return { status: response.status, body: (await response.json()) as Body }
}
