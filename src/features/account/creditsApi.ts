import { getJson, sendJson } from '@/lib/api'

/** A published rotation that names the viewer as an author. */
export type Credit = {
  id: number
  type: string | null
  extraInfo: string | null
  characters: number[]
  owner: { id: number; displayName: string } | null
  publishedAt: string
  dps: number | null
  confirmed: boolean
}

const PATH = '/api/account/credits'

export const fetchCredits = (): Promise<{ credits: Credit[] }> => getJson(PATH)

/** false takes the viewer's name off the rotation */
export const answerCredit = (id: number, confirmed: boolean): Promise<unknown> =>
  sendJson('POST', `${PATH}/${id}`, { confirmed })
