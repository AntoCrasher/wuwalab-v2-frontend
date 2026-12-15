import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { LOGIN_FAILED } from '@/lib/account'
import { toastError } from '@/ui'

/** The other half of the server's sign-in failure redirect (`/?login=failed&reason=`): said in a toast, then dropped from the address. */
export function LoginFailedNotice() {
  const [params, setParams] = useSearchParams()
  const failed = params.get('login') === 'failed'
  const reason = params.get('reason') ?? ''
  useEffect(() => {
    if (!failed) {
      return
    }
    toastError('Discord sign-in did not complete', LOGIN_FAILED[reason] ?? 'Nothing was changed. Try again.')
    setParams(
      (current) => {
        const copy = new URLSearchParams(current)
        copy.delete('login')
        copy.delete('reason')
        return copy
      },
      { replace: true },
    )
  }, [failed, reason, setParams])
  return null
}
