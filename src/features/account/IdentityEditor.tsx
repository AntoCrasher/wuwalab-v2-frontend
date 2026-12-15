import type { Me } from '@/lib/account'
import { Button, HStack, TextInput, toastError, toastSuccess } from '@/ui'
import { useAccount } from './useAccount'

const NAME = 100
const HANDLE = 32

type Props = { user: Me; onSaved: (user: Me) => void; onCancel: () => void }

/** v1's IdentityEditor: the display name and the handle, edited inside the account card. */
export function IdentityEditor({ user, onSaved, onCancel }: Props) {
  const form = useAccount(user)
  const submit = () => {
    if (!form.dirty || !form.ready) {
      return
    }
    form
      .submit()
      .then((saved) => {
        onSaved(saved)
        toastSuccess('Profile updated')
      })
      .catch((error: unknown) => toastError('Could not save', error))
  }
  return (
    <div className="account-editor">
      <TextInput
        label="Display name"
        description="Shown on your profile and rotations. Any casing or language."
        value={form.displayName}
        hasAutoFocus
        onChange={(value: string) => form.setDisplayName(value.slice(0, NAME))}
      />
      <TextInput
        label="Username"
        description={form.checking ? 'Checking…' : 'Lowercase and unique - this is how people find you.'}
        startIcon={<span className="onb-at">@</span>}
        value={form.username}
        hasSpellCheck={false}
        {...(form.error === null ? {} : { status: { type: 'error' as const, message: form.error } })}
        onChange={(value: string) => form.setUsername(value.slice(0, HANDLE))}
        onEnter={submit}
      />
      <HStack gap={2}>
        <Button
          variant="primary"
          size="sm"
          label={form.saving ? 'Saving…' : 'Save'}
          isDisabled={!form.dirty || !form.ready}
          onClick={submit}
        />
        <Button size="sm" label="Cancel" isDisabled={form.saving} onClick={onCancel} />
      </HStack>
    </div>
  )
}
