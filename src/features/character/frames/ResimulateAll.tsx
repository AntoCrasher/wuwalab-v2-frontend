import { useState } from 'react'
import { Button, toastError, toastSuccess } from '@/ui'
import { resimulateAbility, type FrameAdmin } from './frameAdmin'

type Progress = { done: number; total: number; name: string }

/**
 * /admin/abilities: plays the character's abilities again one at a time (each with its variants), reloading the list
 * after each so the rows update as they go; one that fails is counted and the rest go on.
 */
export function ResimulateAll({ admin }: { admin: FrameAdmin }) {
  const [progress, setProgress] = useState<Progress | null>(null)
  async function resimulate() {
    const list = admin.abilities.filter((one) => one.variant === undefined)
    const failed: string[] = []
    for (const [index, ability] of list.entries()) {
      setProgress({ done: index, total: list.length, name: ability.name })
      try {
        await resimulateAbility(admin, ability.abilityId)
        admin.onChanged()
      } catch {
        failed.push(ability.name)
      }
    }
    setProgress(null)
    if (failed.length === 0) {
      toastSuccess(`Simulated ${list.length} abilities`)
    } else {
      toastError('Could not resimulate', new Error(`${failed.length} failed: ${failed.join(', ')}`))
    }
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      label={
        progress === null ? 'Resimulate all' : `${progress.done + 1} / ${progress.total} · ${progress.name}`
      }
      isDisabled={progress !== null}
      onClick={() => void resimulate()}
    />
  )
}
