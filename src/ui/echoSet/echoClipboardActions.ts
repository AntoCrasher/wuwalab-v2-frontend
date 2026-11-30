import { readEchoes, writeEchoes } from '@/lib/echo/echoClipboard'
import type { EchoOptions } from '@/lib/echo/echoOptions'
import { problems, type EchoSet } from '@/lib/echo/echoSet'
import { toastError, toastSuccess } from '../feedback/toast'

/** Copy: the character's five echoes to the clipboard as text (`writeEchoes`), as v1's echo panel says it. */
export async function copyEchoes(set: EchoSet | null, mainEcho: number | null): Promise<void> {
  if (set === null || set.every((slot) => slot === null)) {
    toastError('Nothing to copy', 'This character wears no echoes')
    return
  }
  try {
    await navigator.clipboard.writeText(writeEchoes(set, mainEcho))
    toastSuccess('Echoes copied')
  } catch (error) {
    toastError('Clipboard unavailable', error)
  }
}

/**
 * Paste: echoes from the clipboard, checked as the editor checks them (`problems`); the whole set or nothing. A paste
 * ties the character to no stored set.
 */
export async function pasteEchoes(
  options: EchoOptions,
  apply: (set: EchoSet, mainEcho: number | null) => void,
): Promise<void> {
  let text: string
  try {
    text = await navigator.clipboard.readText()
  } catch (error) {
    toastError('Clipboard unavailable', error)
    return
  }
  const read = readEchoes(text)
  if ('error' in read) {
    toastError('Nothing to paste', read.error)
    return
  }
  const wrong = problems(read.set, options)
  if (wrong.length > 0) {
    toastError('Nothing to paste', wrong.join('; '))
    return
  }
  apply(read.set, read.mainEcho)
  toastSuccess('Echoes pasted')
}
