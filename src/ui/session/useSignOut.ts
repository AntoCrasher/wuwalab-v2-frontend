import { sendJson } from '@/lib/api'
import { confirmDialog } from '../feedback/confirm'
import { toastError } from '../feedback/toast'
import { useSession } from './sessionContext'

/** Signing out, asked first (v1's SignOutConfirmModal). */
export function useSignOut(): () => void {
  const { setUser } = useSession()
  return () => {
    void confirmDialog({ title: 'Sign out?', confirmLabel: 'Sign out' }).then((confirmed) => {
      if (confirmed) {
        sendJson('POST', '/api/auth/logout')
          .then(() => setUser(null))
          .catch((error: unknown) => toastError('Sign-out failed', error))
      }
    })
  }
}
