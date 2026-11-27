import { Badge as AstryxBadge, type BadgeProps } from '@astryxdesign/core/Badge'

/**
 * Astryx's `title` on the badge's span: it spreads its own props after it, so an undefined one here wins. Not in
 * BadgeProps, so it goes in as a plain object.
 */
const NO_TITLE: object = { title: undefined }

/**
 * Astryx's Badge without its native tooltip: it sets `title` to every text label (Badge.js, "set whether or not the
 * label actually fits"), and a native tooltip is not allowed here. A badge that needs a hint wraps itself in Tooltip.
 * Import Badge from src/ui, never from Astryx (the tooltip check says so).
 */
export function Badge(props: BadgeProps) {
  return <AstryxBadge {...props} {...NO_TITLE} />
}
