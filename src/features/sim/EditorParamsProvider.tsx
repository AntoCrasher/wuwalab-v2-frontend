import { useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router-dom'
import { EDITOR_PARAMS, EditorParamsContext, type SetEditorParams } from './editorParams'

/**
 * Holds the editor's state in the page, not its address: a saved rotation's address is only `/sim/:id`. An address
 * that still carries the state (a link from before saving) is read once, then cleaned.
 */
export function EditorParamsProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useSearchParams()
  const [params, setParams] = useState(() => {
    const own = new URLSearchParams()
    EDITOR_PARAMS.forEach((key) => {
      const value = address.get(key)
      if (value !== null) {
        own.set(key, value)
      }
    })
    return own
  })
  useEffect(() => {
    if (EDITOR_PARAMS.some((key) => address.has(key))) {
      const rest = new URLSearchParams(address)
      EDITOR_PARAMS.forEach((key) => rest.delete(key))
      setAddress(rest, { replace: true })
    }
  }, [address, setAddress])
  const set: SetEditorParams = (next) =>
    setParams((current) => new URLSearchParams(typeof next === 'function' ? next(current) : next))

  return <EditorParamsContext.Provider value={[params, set]}>{children}</EditorParamsContext.Provider>
}
