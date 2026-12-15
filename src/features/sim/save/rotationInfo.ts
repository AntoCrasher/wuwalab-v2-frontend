import { authorsBody, sameAuthors, type Author } from '@/lib/authors'

type Texts = { type: string; extraInfo: string; description: string; videoUrl: string }

/** What describes a rotation and is never part of its contents: saved without a run, live at once even when published. */
export type RotationInfo = Texts & { authors: Author[] }

const NO_TEXTS: Texts = { type: '', extraInfo: '', description: '', videoUrl: '' }

export const NO_INFO: RotationInfo = { ...NO_TEXTS, authors: [] }

const KEYS = Object.keys(NO_TEXTS) as (keyof Texts)[]

export const sameInfo = (one: RotationInfo, other: RotationInfo): boolean =>
  KEYS.every((key) => one[key].trim() === other[key].trim()) && sameAuthors(one.authors, other.authors)

/** The info as the backend takes it: an empty text is none. */
export const infoBody = (info: RotationInfo): Record<string, unknown> => ({
  ...Object.fromEntries(KEYS.map((key) => [key, info[key].trim() === '' ? null : info[key].trim()])),
  authors: authorsBody(info.authors),
})
