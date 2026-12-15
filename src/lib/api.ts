const NO_CONTENT = 204

/** An answer that is not ok: what the server said, and its status. */
export class RequestError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function failure(path: string, response: Response): Promise<RequestError> {
  const body: unknown = await response.json().catch(() => null)
  if (typeof body === 'object' && body !== null && 'error' in body && typeof body.error === 'string') {
    return new RequestError(body.error, response.status)
  }
  return new RequestError(`${path} answered ${response.status}`, response.status)
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal: signal ?? null, headers: { Accept: 'application/json' } })
  if (!response.ok) {
    throw await failure(path, response)
  }
  return (await response.json()) as T
}

export async function sendJson<T>(
  method: 'POST' | 'PUT' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown,
): Promise<T> {
  const response = await fetch(path, {
    method,
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body === undefined ? null : JSON.stringify(body),
  })
  if (!response.ok) {
    throw await failure(path, response)
  }
  return (response.status === NO_CONTENT ? undefined : await response.json()) as T
}

/** How long a stream may send nothing before it counts as dead: a server process that died leaves it open for good. */
const STALL_MS = 60_000

/** The stream's next piece, or an error once nothing has come for `STALL_MS`. */
async function readOrStall(
  reader: ReadableStreamDefaultReader<string>,
): Promise<ReadableStreamReadResult<string>> {
  let timer = 0
  const stalled = new Promise<never>((_, reject) => {
    timer = window.setTimeout(() => reject(new Error('The server stopped answering')), STALL_MS)
  })
  try {
    return await Promise.race([reader.read(), stalled])
  } catch (error) {
    void reader.cancel()
    throw error
  } finally {
    window.clearTimeout(timer)
  }
}

/** A POST answered as lines of JSON (`application/x-ndjson`): each line handed over as it arrives. */
export async function streamJson(
  path: string,
  body: unknown,
  onLine: (line: unknown) => void,
  signal?: AbortSignal,
): Promise<void> {
  const response = await fetch(path, {
    method: 'POST',
    signal: signal ?? null,
    headers: { Accept: 'application/x-ndjson', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!response.ok || response.body === null) {
    throw await failure(path, response)
  }
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  let rest = ''
  for (;;) {
    const { done, value } = await readOrStall(reader)
    const lines = (rest + (value ?? '')).split('\n')
    rest = done ? '' : (lines.pop() ?? '')
    lines.filter((line) => line.trim() !== '').forEach((line) => onLine(JSON.parse(line) as unknown))
    if (done) {
      return
    }
  }
}
