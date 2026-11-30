import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Diamond } from '@/ui'
import { VersionTag } from './VersionTag'
import './siteFooter.css'

/** One column of the footer: a heading over its links. */
function FooterCol({ title, children }: { title: string; children: ReactNode }) {
  return (
    <nav className="footer-col" aria-label={title}>
      <div className="footer-col-hdr">
        <Diamond className="footer-col-mark" />
        {title}
      </div>
      {children}
    </nav>
  )
}

/** A page of v1's footer that v2 does not have yet: listed, dim, not a link. */
function Later({ children }: { children: ReactNode }) {
  return <span className="footer-later">{children}</span>
}

/** v1's site footer (components/SiteFooter): the brand and the rights line, then the link columns. */
export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-main">
        <div className="footer-brand">
          <div className="footer-brand-name">
            <Diamond className="footer-brand-mark" />
            WUWALAB
            <VersionTag />
          </div>
          <div className="footer-brand-desc">
            Frame-accurate rotation simulation and DPS theorycrafting for Wuthering Waves. Independent fan
            project, unaffiliated with Kuro Games. Wuthering Waves and all game assets are the property of
            Kuro Games.
          </div>
          <div className="footer-copyright">© 2026 WuwaLAB</div>
        </div>

        <FooterCol title="Simulation">
          <Link to="/sim">Simulator</Link>
          <Later>Loop DPS</Later>
          <Later>2 Min DPS</Later>
          <Later>Sequences</Later>
        </FooterCol>

        <FooterCol title="Data">
          <Link to="/characters">Characters</Link>
          <Later>Weapons</Later>
          <Link to="/echoes">Echoes</Link>
          <Later>Sonatas</Later>
        </FooterCol>

        <FooterCol title="Site">
          <Later>Guide</Later>
          <Later>Changelog</Later>
          <Later>Announcements</Later>
          <Later>Supporters</Later>
          <a href="https://discord.gg/ZNQ25mRmnq" target="_blank" rel="noreferrer">
            Discord ↗
          </a>
        </FooterCol>
      </div>
    </footer>
  )
}
