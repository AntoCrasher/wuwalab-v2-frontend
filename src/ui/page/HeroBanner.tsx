import type { CSSProperties, ReactNode } from 'react'
import './heroBanner.css'

/** Where the art sits: background-position in percent, and its width in percent of the banner. */
export type HeroArt = { url: string; x: number; y: number; scale: number }

type Props = { art?: HeroArt | null; accent?: string; children: ReactNode }

/**
 * v1's full-width banner: it breaks out of the page column to the window's edges, the art on the right under a
 * left-to-right fade and a bottom one, the content in the page's centered column. Shared by the character, weapon
 * and home pages; `accent` is `--hero-accent` for the content (a character's element color).
 */
export function HeroBanner({ art, accent, children }: Props) {
  const style = {
    ...(accent === undefined ? {} : { '--hero-accent': accent }),
    ...(art === null || art === undefined
      ? {}
      : {
          backgroundImage: `url('${art.url}')`,
          backgroundPosition: `${art.x}% ${art.y}%`,
          backgroundSize: `${art.scale}% auto`,
        }),
  } as CSSProperties
  return (
    <section className="wl-hero" style={style}>
      <div className="wl-hero-main">{children}</div>
    </section>
  )
}
