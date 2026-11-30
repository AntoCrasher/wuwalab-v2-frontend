import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { LoadError, LoadFailed, StatusPage } from '@/ui'

/** What a thrown value says, for the line under the message. */
function said(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`
  }
  return error instanceof Error ? error.message : String(error)
}

/**
 * v1's NotFoundPage: the page of an address nothing answers (the catch-all route), and the router's error page, drawn
 * inside the site's layout so the nav stays. A page that threw says what it threw: this site's readers are its admins.
 */
export function ErrorPage() {
  const error = useRouteError()
  if (error instanceof LoadError) {
    return <LoadFailed message={error.message} />
  }
  // a page's code asked for after a new version went up: its file is gone
  const stale = error instanceof Error && /dynamically imported module|Failed to fetch/i.test(error.message)
  // as the catch-all there is no error; as the error page, only a 404 answer is a missing page
  const missing =
    error === undefined || error === null || (isRouteErrorResponse(error) && error.status === 404)

  if (stale) {
    return (
      <StatusPage
        mark="Stale"
        kicker="Out of date"
        headline="This page has been updated."
        detail="Reload to pick up the new version."
        actions={[{ label: 'Reload', onClick: () => window.location.reload() }]}
      />
    )
  }
  if (!missing) {
    return (
      <StatusPage
        mark="Error"
        kicker="Something broke"
        headline="This page ran into a problem."
        detail="Reloading usually clears it."
        note={<code className="status-code">{said(error)}</code>}
        actions={[
          { label: 'Reload', onClick: () => window.location.reload() },
          { label: 'Home', to: '/' },
        ]}
      />
    )
  }
  return (
    <StatusPage
      mark="404"
      kicker="Page not found"
      headline="Nothing here."
      detail="The page moved, never existed, or is not available."
      note="Check the address, or pick up from somewhere that does exist."
      actions={[
        { label: 'Home', to: '/' },
        { label: 'Characters', to: '/characters' },
        { label: 'Simulator', to: '/sim' },
      ]}
    />
  )
}
