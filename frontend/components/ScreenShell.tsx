/**
 * ScreenShell — the state screens every screen renders through.
 *
 * One place for the six states the product-ui support matrix names:
 * loading, empty, error, permissionDenied, offline, unavailable. A screen
 * renders its content only when `state` is 'ready' (or omitted); otherwise
 * the shell renders the matching state screen. The `unavailable` state is
 * the honest "this list is not deployed on the server yet" state the
 * Builder page already uses for its lists.
 */
import {EmptyState, ErrorState, LoadingState} from '@modula/product-ui'
import type {ScreenState} from '../app/screens.js'

export type ScreenShellProps = {
  state?: ScreenState | 'ready' | undefined
  error?: string | undefined
  emptyTitle?: string | undefined
  emptyBody?: string | undefined
  children?: unknown
}

export function ScreenShell(props: ScreenShellProps) {
  const state = props.state ?? 'ready'
  if (state === 'loading') return <LoadingState title="Loading…" />
  if (state === 'empty') {
    return <EmptyState title={props.emptyTitle ?? 'Nothing here yet'} body={props.emptyBody ?? ''} />
  }
  if (state === 'error') {
    return <ErrorState title="Something went wrong" body={props.error ?? 'Try again.'} />
  }
  if (state === 'permissionDenied') {
    return <ErrorState title="Admin only" body="This section is for programme admins." />
  }
  if (state === 'offline') {
    return <ErrorState title="You're offline" body="Check your connection and try again." />
  }
  if (state === 'unavailable') {
    return (
      <ErrorState
        title="Not available yet"
        body="This list is not deployed on the server yet."
      />
    )
  }
  return <>{props.children}</>
}
