import { sendJson } from '@/lib/api'

export const SITE_SETTINGS = '/api/admin/site-settings'

export type SiteSettings = {
  /** how many rotations the queue calculates at the same time */
  calculationsAtOnce: number
  limits: { min: number; max: number }
  /** the engine service as it is now; null: it does not answer */
  /** null: not running; a number is null from an engine build that does not report it */
  engine: {
    cores: number | null
    slots: number | null
    memoryMb: number | null
    running: number | null
    waiting: number | null
  } | null
  /** the queue's own service and its worker processes */
  service: { running: boolean; workers: number }
}

export const saveSiteSettings = (change: { calculationsAtOnce: number }): Promise<SiteSettings> =>
  sendJson<SiteSettings>('PUT', SITE_SETTINGS, change)
