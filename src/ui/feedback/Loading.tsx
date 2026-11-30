import { useCover } from './useCover'

/** A first load, with nothing to show yet: it draws nothing itself and holds the page's loading cover (`LoadCover`). */
export function Loading() {
  useCover(true, 'first')
  return null
}
