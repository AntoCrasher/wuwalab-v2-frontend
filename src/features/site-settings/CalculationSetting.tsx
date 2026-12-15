import { useState } from 'react'
import { Facts, NumberInput, toastError, toastSuccess, type Fact } from '@/ui'
import { SettingRow } from './SettingRow'
import { saveSiteSettings, type SiteSettings } from './siteSettingsApi'

function factsOf({ engine, service }: SiteSettings): Fact[] {
  const queue = { label: 'Queue', value: service.running ? `On, ${service.workers} working` : 'Not running' }
  if (engine === null) {
    return [queue, { label: 'Engine', value: 'Not running' }]
  }
  return [
    queue,
    {
      label: 'Engine',
      value: engine.running === null ? 'On' : `${engine.running} running, ${engine.waiting ?? 0} waiting`,
    },
    { label: 'Cores', value: engine.cores ?? '—' },
    { label: 'Engine memory', value: engine.memoryMb === null ? '—' : `${Math.round(engine.memoryMb)} MB` },
  ]
}

/** The typed number and its save; a number out of range goes back to the saved one. */
function useAtOnce(initial: SiteSettings) {
  const [saved, setSaved] = useState(initial)
  const [typed, setTyped] = useState<number | null>(initial.calculationsAtOnce)
  const [busy, setBusy] = useState(false)
  const { min, max } = saved.limits

  const commit = async () => {
    if (typed === saved.calculationsAtOnce) {
      return
    }
    if (typed === null || !Number.isInteger(typed) || typed < min || typed > max) {
      setTyped(saved.calculationsAtOnce)
      return
    }
    setBusy(true)
    try {
      const next = await saveSiteSettings({ calculationsAtOnce: typed })
      setSaved(next)
      setTyped(next.calculationsAtOnce)
      toastSuccess('Saved')
    } catch (error) {
      setTyped(saved.calculationsAtOnce)
      toastError('Not saved', error)
    } finally {
      setBusy(false)
    }
  }
  return { saved, typed, setTyped, busy, commit }
}

/** How many rotations the queue calculates at once: saved when the field loses focus or on Enter, as v1. */
export function CalculationSetting({ initial }: { initial: SiteSettings }) {
  const { saved, typed, setTyped, busy, commit } = useAtOnce(initial)
  const { min, max } = saved.limits
  const cores = saved.engine?.cores ?? null

  return (
    <SettingRow
      name="Rotations calculated at once"
      desc="How many rotations a bulk job (Recalculate, Publish) calculates at the same time. More than the server's cores is no faster. Each one takes about 200 MB while it works. Takes effect right away."
      control={
        <NumberInput
          label={`Rotations (${min}-${max})`}
          size="sm"
          width={160}
          isIntegerOnly
          min={min}
          max={max}
          value={typed}
          isDisabled={busy}
          onChange={setTyped}
          onBlur={() => void commit()}
          onEnter={() => void commit()}
        />
      }
    >
      {cores !== null && saved.calculationsAtOnce > cores && (
        <p className="ss-warn">
          This server has {cores} cores, so more than {cores} only takes memory.
        </p>
      )}
      <Facts facts={factsOf(saved)} />
    </SettingRow>
  )
}
