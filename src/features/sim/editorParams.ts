import { createContext, useContext } from 'react'

/** The editor's state as parameters (rows, team, builds, settings, Avg. crit, the imported run's info), as its link carried them before saving. */
export const EDITOR_PARAMS = [
  'r',
  't',
  'k',
  'fps',
  'gap',
  'ca',
  'cm',
  'sa',
  'sm',
  'sb',
  'ob',
  'cw',
  'rt',
  'it',
  'ib',
  'ih',
  'ping',
  'avg',
  'c',
  'im',
  'se',
  'sc',
  'ot',
  'bf',
] as const

export type EditorParams = URLSearchParams
export type SetEditorParams = (
  next: URLSearchParams | ((current: URLSearchParams) => URLSearchParams),
  options?: { replace?: boolean },
) => void

export const EditorParamsContext = createContext<[EditorParams, SetEditorParams] | null>(null)

/** The editor's state parameters, as `useSearchParams` gives the address's. */
export function useEditorParams(): [EditorParams, SetEditorParams] {
  const value = useContext(EditorParamsContext)
  if (value === null) {
    throw new Error('useEditorParams needs an EditorParamsProvider')
  }
  return value
}
