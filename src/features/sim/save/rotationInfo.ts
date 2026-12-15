/** What describes a rotation and is never part of its contents: saved without a run, live at once even when published. */
export type RotationInfo = { type: string; extraInfo: string; description: string; videoUrl: string }

export const NO_INFO: RotationInfo = { type: '', extraInfo: '', description: '', videoUrl: '' }

const KEYS = Object.keys(NO_INFO) as (keyof RotationInfo)[]

export const sameInfo = (one: RotationInfo, other: RotationInfo): boolean =>
  KEYS.every((key) => one[key].trim() === other[key].trim())

/** The info as the backend takes it: an empty text is none. */
export const infoBody = (info: RotationInfo): Record<string, string | null> =>
  Object.fromEntries(KEYS.map((key) => [key, info[key].trim() === '' ? null : info[key].trim()]))
