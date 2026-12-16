import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Outlet,
  Route,
  RouterProvider,
  useLocation,
} from 'react-router-dom'
import type { ReactNode } from 'react'
import type { Need } from '@/lib/account'
import { AdminIndexPage } from '@/features/admin-index/AdminIndexPage'
import { CharacterEditorPage } from '@/features/character-editor/CharacterEditorPage'
import { AdminAbilitiesPage } from '@/features/character/AdminAbilitiesPage'
import { AdminCancelsPage } from '@/features/character/AdminCancelsPage'
import { CharacterPage } from '@/features/character/CharacterPage'
import { CharactersPage } from '@/features/characters/CharactersPage'
import { BulletPage } from '@/features/game-bullet/BulletPage'
import { MontagePage } from '@/features/game-montage/MontagePage'
import { RowPage } from '@/features/game-row/RowPage'
import { SimPage } from '@/features/sim/SimPage'
import { V1RotationPage } from '@/features/v1-rotation/V1RotationPage'
import { RotationViewPage } from '@/features/sim/view/RotationViewPage'
import { SkillsPage } from '@/features/game-skills/SkillsPage'
import { TermColorsPage } from '@/features/term-colors/TermColorsPage'
import { BuffCatalogPage } from '@/features/buff-catalog/BuffCatalogPage'
import { WeaponAdminPage } from '@/features/weapon-admin/WeaponAdminPage'
import { EchoAdminPage } from '@/features/echo-admin/EchoAdminPage'
import { EchoAbilitiesPage } from '@/features/character/echoes/EchoAbilitiesPage'
import { EchoPage } from '@/features/character/echoes/EchoPage'
import { EchoesPage } from '@/features/characters/echoes/EchoesPage'
import { AccountPage } from '@/features/account/AccountPage'
import { AdminUsersPage } from '@/features/admin-users/AdminUsersPage'
import { OutdatedRotationsPage } from '@/features/rotation-lookup/OutdatedRotationsPage'
import { RotationLookupPage } from '@/features/rotation-lookup/RotationLookupPage'
import { VerificationDetailPage } from '@/features/rotation-lookup/VerificationDetailPage'
import { VerificationPage } from '@/features/rotation-lookup/VerificationPage'
import { SiteSettingsPage } from '@/features/site-settings/SiteSettingsPage'
import { StyleguidePage } from '@/features/styleguide/StyleguidePage'
import { Access, AppShell, AstryxRoot, PageScrollbar, SessionProvider, SignInHost } from '@/ui'
import { ErrorPage } from './ErrorPage'
import { LoginFailedNotice } from './LoginFailedNotice'
import { PageFade } from './PageFade'
import { DesktopOnly } from './DesktopOnly'
import { RotationEntry } from './RotationEntry'
import { SimEntry } from './SimEntry'
import { DeletedRotationsPage } from '@/features/sim-hub/deleted/DeletedRotationsPage'
import { EchoSetsPage } from '@/features/echo-sets/EchoSetsPage'
import { SiteFooter } from './SiteFooter'
import { SiteNav } from './SiteNav'

/** The rotation editor and a published rotation own their whole screen (v1's rule): no footer under them. */
const isEditor = (pathname: string) => /^\/(sim\/(new|\d+)|rotation\/\d+)\/?$/.test(pathname)

/** The page around every route: the theme, the site nav, the page scrollbar, the fade a page comes in with. */
function Layout({ children = <Outlet /> }: { children?: ReactNode }) {
  const editor = isEditor(useLocation().pathname)
  return (
    <AstryxRoot>
      <LoginFailedNotice />
      <SignInHost />
      <AppShell variant="section" height="auto" contentPadding={0} topNav={<SiteNav />}>
        <PageScrollbar />
        <div className="site-body">
          <PageFade>{children}</PageFade>
        </div>
        {!editor && <SiteFooter />}
      </AppShell>
    </AstryxRoot>
  )
}

/** The routes under it are for signed-in accounts, or for a role. */
function Gated({ need }: { need: Need }) {
  return (
    <Access need={need}>
      <Outlet />
    </Access>
  )
}

/** The simulator's routes: refused on a phone before it asks to sign in. */
const SimGate = () => (
  <DesktopOnly>
    <Gated need="account" />
  </DesktopOnly>
)

/** The error page when the layout itself threw: the same chrome around it, drawn again. */
const LAYOUT_FAILED = (
  <Layout>
    <ErrorPage />
  </Layout>
)

/** A data router: the sim editor's leave guard (`useBlocker`) needs one. */
const router = createBrowserRouter(
  createRoutesFromElements(
    <Route element={<Layout />} errorElement={LAYOUT_FAILED}>
      {/* a page that throws is replaced by the error page, under the nav that is already there */}
      <Route errorElement={<ErrorPage />}>
        <Route path="/" element={<Navigate to="/characters" replace />} />
        <Route path="/rotation/:id" element={<RotationViewPage />} />
        <Route element={<SimGate />}>
          <Route path="/sim" element={<SimEntry />} />
          <Route path="/sim/all" element={<SimEntry everyone />} />
          <Route path="/sim/deleted" element={<DeletedRotationsPage />} />
          <Route path="/sim/echo-sets" element={<EchoSetsPage />} />
          <Route path="/sim/new" element={<SimPage />} />
          <Route path="/sim/:id" element={<RotationEntry />} />
          <Route path="/sim/:id/v1" element={<V1RotationPage />} />
        </Route>
        <Route element={<Gated need="account" />}>
          <Route path="/account" element={<AccountPage />} />
        </Route>
        <Route path="/characters" element={<CharactersPage />} />
        <Route path="/characters/:id" element={<CharacterPage />} />
        <Route path="/echoes" element={<EchoesPage />} />
        <Route path="/echoes/:id" element={<EchoPage />} />
        <Route element={<Gated need="moderator" />}>
          <Route path="/moderator/verification" element={<VerificationPage />} />
          <Route path="/moderator/verification/:id" element={<VerificationDetailPage />} />
        </Route>
        <Route element={<Gated need="admin" />}>
          <Route path="/admin" element={<AdminIndexPage />} />
          <Route path="/admin/characters" element={<CharacterEditorPage />} />
          <Route path="/admin/abilities" element={<AdminAbilitiesPage />} />
          <Route path="/admin/cancels" element={<AdminCancelsPage />} />
          <Route path="/admin/colors" element={<TermColorsPage />} />
          <Route path="/admin/buffs" element={<BuffCatalogPage />} />
          <Route path="/admin/weapons" element={<WeaponAdminPage />} />
          <Route path="/admin/weapons/:type" element={<WeaponAdminPage />} />
          <Route path="/admin/echoes" element={<EchoAdminPage />} />
          <Route path="/admin/echoes/:kind" element={<EchoAdminPage />} />
          <Route path="/admin/echo-abilities" element={<EchoAbilitiesPage />} />
          <Route path="/admin/game/montage" element={<MontagePage />} />
          <Route path="/admin/game/bullet/:bulletId" element={<BulletPage />} />
          <Route path="/admin/game/row/:kind/:rowId" element={<RowPage />} />
          <Route path="/admin/game/:characterId" element={<SkillsPage />} />
          <Route path="/admin/users" element={<AdminUsersPage />} />
          <Route path="/admin/lookup" element={<RotationLookupPage />} />
          <Route path="/admin/outdated" element={<OutdatedRotationsPage />} />
          <Route path="/admin/site-settings" element={<SiteSettingsPage />} />
          <Route path="/admin/styleguide" element={<StyleguidePage />} />
        </Route>
        <Route path="*" element={<ErrorPage />} />
      </Route>
    </Route>,
  ),
)

export function App() {
  return (
    <SessionProvider>
      <RouterProvider router={router} />
    </SessionProvider>
  )
}
