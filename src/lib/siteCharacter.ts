/** A character as the site's lists draw it: its name, color and portrait. */
export type SiteCharacter = {
  id: number
  /** its place on the site: the male and female Rover of an element share one */
  position: number
  name: string
  /** the label for tight places: the short name where one is set */
  railName: string
  color: string
  thumb: string | null
  /** higher is newer */
  releaseOrder: number
}
