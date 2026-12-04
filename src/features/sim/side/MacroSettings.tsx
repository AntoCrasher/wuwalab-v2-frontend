import { Button, toastError, toastSuccess } from '@/ui'
import { macroText } from '@/lib/sim/simMacro'
import type { SimTimeline } from '@/lib/sim/simTypes'
import { SettingRow } from './SettingRow'

async function copyMacro(timeline: SimTimeline): Promise<void> {
  const macro = macroText(timeline)
  if (macro === null) {
    toastError('Nothing to copy', 'The run pressed no key')
    return
  }
  try {
    await navigator.clipboard.writeText(macro.text)
  } catch (error) {
    toastError('Clipboard unavailable', error)
    return
  }
  if (macro.unknown.length > 0) {
    toastError('Macro copied without some keys', `The macro has no key for ${macro.unknown.join(', ')}`)
    return
  }
  toastSuccess('Macro copied')
}

/** The run's inputs as a combat tracker macro (`macroText`), copied as text for its Macro tab. */
export function MacroSettings({ timeline }: { timeline: SimTimeline | null }) {
  return (
    <section className="side-settings-group">
      <h3 className="side-settings-head">Export</h3>
      <SettingRow
        name="Inputs as a macro"
        hint="Copies every key's absolute frame for the combat tracker's Macro tab, at the engine fps with the frame rate fixed."
      >
        <Button
          label="Copy"
          size="sm"
          isDisabled={timeline === null}
          onClick={() => timeline && void copyMacro(timeline)}
        />
      </SettingRow>
    </section>
  )
}
