import { useState } from 'react'
import { Button } from '@astryxdesign/core/Button'
import { Dialog } from '@astryxdesign/core/Dialog'
import { Heading } from '@astryxdesign/core/Heading'
import { HStack } from '@astryxdesign/core/HStack'
import { Text } from '@astryxdesign/core/Text'
import { TextInput } from '@astryxdesign/core/TextInput'
import { VStack } from '@astryxdesign/core/VStack'
import { sendJson } from '@/lib/api'
import { discordLoginUrl, type AuthWays, type Me } from '@/lib/account'
import { toastError } from '../feedback/toast'
import { useSession } from './sessionContext'

type Props = { auth: AuthWays; onSignedIn: (user: Me) => void; onClose: () => void }

/** The sign-in dialog when a page asked for it: drawn once, inside the theme. */
export function SignInHost() {
  const { session, signingIn, setUser, closeSignIn } = useSession()
  if (!signingIn || session.state !== 'ready') {
    return null
  }
  return <SignInDialog auth={session.auth} onSignedIn={setUser} onClose={closeSignIn} />
}

/** The local server's sign-in as an existing account by its id: offered only where the server allows it. */
function DevLogin({ onSignedIn, onClose }: Omit<Props, 'auth'>) {
  const [id, setId] = useState('1')
  const [busy, setBusy] = useState(false)
  const signIn = () => {
    setBusy(true)
    sendJson<{ user: Me }>('POST', '/api/auth/dev-login', { id: Number(id) })
      .then(({ user }) => {
        onSignedIn(user)
        onClose()
      })
      .catch((error: unknown) => {
        toastError('Sign-in failed', error)
        setBusy(false)
      })
  }
  return (
    <VStack gap={2}>
      <Text color="secondary">Local server: sign in as an account by its id.</Text>
      <HStack gap={2} align="end">
        <TextInput
          label="User id"
          value={id}
          hasAutoFocus
          onChange={(value: string) => setId(value.replace(/\D/g, ''))}
          onEnter={signIn}
        />
        <Button variant="primary" label="Sign in" isDisabled={id === '' || busy} onClick={signIn} />
      </HStack>
    </VStack>
  )
}

/** v1's SignInModal: Discord is the way in. */
function SignInDialog({ auth, onSignedIn, onClose }: Props) {
  const here = window.location.pathname + window.location.search
  return (
    <Dialog isOpen onOpenChange={(open) => (open ? undefined : onClose())} width={380} padding={5}>
      <VStack gap={4}>
        <Heading level={3}>Sign in</Heading>
        <Button
          variant="discord"
          size="lg"
          width="100%"
          label="Sign in with Discord"
          isDisabled={!auth.discord}
          href={discordLoginUrl(here)}
        />
        {!auth.discord && <Text color="secondary">Discord sign-in is not set up on this server.</Text>}
        {auth.devLogin && <DevLogin onSignedIn={onSignedIn} onClose={onClose} />}
      </VStack>
    </Dialog>
  )
}
