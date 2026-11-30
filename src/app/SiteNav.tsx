import { Link, useLocation } from 'react-router-dom'
import { Button, Diamond, TopNav, TopNavItem } from '@/ui'
import { DiscordMark, HeartMark } from './navMarks'
import { VersionTag } from './VersionTag'
import './siteNav.css'

const LINKS = [
  { label: 'Profiles', href: '/profiles', match: '/profiles', built: false },
  { label: 'Characters', href: '/characters', match: '/characters', built: true },
  { label: 'Echoes', href: '/echoes', match: '/echoes', built: true },
  { label: 'Simulator', href: '/sim', match: '/sim', built: true },
  { label: 'Calculations', href: '/calcs/2min', match: '/calcs', built: false },
  { label: 'Admin', href: '/admin', match: '/admin', built: true },
]

const isOn = (pathname: string, target: string) => pathname === target || pathname.startsWith(`${target}/`)

export function SiteNav() {
  const { pathname } = useLocation()

  return (
    <TopNav
      label="Site"
      className="site-topnav"
      heading={
        <Link to="/" className="site-nav-brand">
          <Diamond className="site-nav-mark" />
          WUWALAB
          <VersionTag />
        </Link>
      }
      startContent={LINKS.map((l) => (
        <TopNavItem
          key={l.href}
          label={l.label}
          href={l.href}
          isSelected={isOn(pathname, l.match)}
          isDisabled={!l.built}
        />
      ))}
      endContent={
        <span className="site-nav-end">
          <span className="site-nav-cta">
            <Button
              variant="discord"
              size="sm"
              label="Discord"
              icon={<DiscordMark />}
              href="https://discord.gg/ZNQ25mRmnq"
              target="_blank"
              tooltip="Join the WuwaLAB Discord"
            />
            <Button variant="support" size="sm" label="Support" icon={<HeartMark />} isDisabled />
          </span>
          <Button variant="primary" size="sm" label="Sign in" isDisabled />
        </span>
      }
    />
  )
}
