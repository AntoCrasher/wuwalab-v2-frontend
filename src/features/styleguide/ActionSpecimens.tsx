import { Button, confirmDialog, toastError, toastInfo, toastSuccess } from '@/ui'
import { ProgressSpecimen } from './ProgressSpecimen'
import { Specimen } from './Specimen'

const ask = (danger: boolean) =>
  void confirmDialog({
    title: danger ? 'Delete this row?' : 'Sign out?',
    message: 'A styleguide sample: nothing happens.',
    confirmLabel: danger ? 'Delete' : 'Sign out',
    danger,
  })

/** What answers an action: a toast, a confirm dialog, a job's progress. */
export function ActionSpecimens() {
  return (
    <>
      <Specimen label="Toasts: done, notice, failure">
        <Button size="sm" label="Success" onClick={() => toastSuccess('Profile updated')} />
        <Button size="sm" label="Notice" onClick={() => toastInfo('Echo sets updated', 'Jinhsi\nZhezhi')} />
        <Button
          size="sm"
          label="Error"
          onClick={() => toastError('Not saved', 'The server refused the change.')}
        />
      </Specimen>
      <Specimen label="Confirm before an action">
        <Button size="sm" label="Ask" onClick={() => ask(false)} />
        <Button variant="destructive" size="sm" label="Delete" onClick={() => ask(true)} />
      </Specimen>
      <Specimen label="Progress of a running job">
        <ProgressSpecimen />
      </Specimen>
    </>
  )
}
