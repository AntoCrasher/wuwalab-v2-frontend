import { useEffect, type ReactNode } from 'react'
import { LinkProvider } from '@astryxdesign/core/Link'
import { Theme } from '@astryxdesign/core/theme'
import { ToastViewport } from '@astryxdesign/core/Toast'
import '@astryxdesign/core/astryx.css'
import './astryx/index.css'
import './ledger.css'
import './page/page.css'
import { preloadBuffNames } from './buffs/useBuffNames'
import { DialogBridge } from './feedback/DialogBridge'
import { LoadCover } from './feedback/LoadCover'
import { RouterLink } from './RouterLink'
import { TermsProvider } from './terms/TermsProvider'
import { ToastBridge } from './feedback/ToastBridge'
import { wuwalabTheme } from './theme/wuwalabTheme'
import { useInputModality } from './useInputModality'

const TOAST_INSET = { top: 72, end: 16 }

export function AstryxRoot({ children }: { children: ReactNode }) {
  useInputModality()
  useEffect(preloadBuffNames, [])

  return (
    <Theme theme={wuwalabTheme} mode="dark">
      <LinkProvider component={RouterLink}>
        <ToastViewport position="topEnd" inset={TOAST_INSET}>
          <ToastBridge />
          <DialogBridge />
          <LoadCover />
          <TermsProvider>{children}</TermsProvider>
        </ToastViewport>
      </LinkProvider>
    </Theme>
  )
}
