type AgentData = { mobile?: boolean; platform?: string }

const agentData = (navigator as Navigator & { userAgentData?: AgentData }).userAgentData

/** The browser's own word: Chromium's flag, else the user agent; iPadOS calls itself a Mac with touch points. */
const mobileAgent = agentData
  ? agentData.mobile === true
  : /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
    (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1)

/** Where touch is not trusted: a controller's software makes Windows report touch as the main input beside a mouse. */
const computerOs = agentData?.platform
  ? ['Windows', 'macOS'].includes(agentData.platform)
  : /Windows NT|Macintosh/.test(navigator.userAgent)

/** No laptop's screen is this short in CSS pixels; every phone's is. */
const PHONE_SHORT_SIDE = 500

/**
 * Whether this is a phone or tablet: asked of the device, so a narrow desktop window is none. An Android browser on
 * "Desktop site" says it is a Linux computer, so all but Windows and macOS are judged by their touch screen.
 */
export const isTouchDevice = (): boolean =>
  mobileAgent ||
  (!computerOs &&
    navigator.maxTouchPoints > 0 &&
    (window.matchMedia('(pointer: coarse)').matches ||
      Math.min(screen.width, screen.height) < PHONE_SHORT_SIDE))

/** A tablet's short side is at least this. */
const TABLET_SHORT_SIDE = 600

/** Whether it is a phone, either way it is held: a page too wide for one lays itself out for it. */
export const isPhone = (): boolean =>
  isTouchDevice() && Math.min(screen.width, screen.height) < TABLET_SHORT_SIDE
