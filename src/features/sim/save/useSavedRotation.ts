import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getJson, sendJson } from '@/lib/api'
import { toastError, toastInfo, toastSuccess } from '@/ui'
import { useEditorParams } from '../editorParams'
import type { useSim } from '../useSim'
import { paramsOf, savedOf, type LoadedRotation, type SavedSim } from './savedRotation'

type Sim = ReturnType<typeof useSim>

/** What was last loaded or saved: its id, details and state, and that state's link text. */
type Stored = { id: number; type: string; extraInfo: string; sim: SavedSim; key: string }

type Busy = 'loading' | 'saving' | null

export type SavedRotation = {
  /** the saved rotation's id, null for a new one (`/sim/new`) */
  id: number | null
  /** v1's rotation type: Solo or Duo for a team of one or two (whatever was picked), else the pick ('' for none) */
  type: string
  /** v1's extra info, e.g. "5L 3F" */
  extraInfo: string
  setType: (type: string) => void
  setExtraInfo: (extraInfo: string) => void
  /** the team's members: one or two lock the type to Solo or Duo */
  teamSize: number
  /** the editor differs from what was last saved (a new one: it has rows) */
  dirty: boolean
  loading: boolean
  /** a saved rotation is in the editor: loaded, or saved from here (never for a new one) */
  loaded: boolean
  saving: boolean
  error: string | null
  save: () => void
  /** back to what was last saved; null for a new rotation, which has nothing to go back to */
  discard: (() => void) | null
  back: () => void
}

function storedOf(loaded: LoadedRotation): Stored {
  return {
    id: loaded.id,
    type: loaded.type ?? '',
    extraInfo: loaded.extraInfo ?? '',
    sim: loaded.sim,
    key: paramsOf(loaded.sim).toString(),
  }
}

/** v1's `RotationType::forTeam`: Solo or Duo by the team's size, whatever was picked; a full team keeps its pick. */
function typeForTeam(members: number, picked: string): string {
  if (members === 1) {
    return 'Solo'
  }
  if (members === 2) {
    return 'Duo'
  }
  return picked === 'Solo' || picked === 'Duo' ? '' : picked
}

function messageOf(failed: unknown): string {
  return failed instanceof Error ? failed.message : String(failed)
}

/** The link for a stored state, with the viewer's Avg. crit kept. */
function queryOf(stored: Stored, avg: string | null): URLSearchParams {
  const query = paramsOf(stored.sim)
  if (avg !== null) {
    query.set('avg', avg)
  }
  return query
}

/** Loads the rotation the address names into the link, each one once (not again on every edit). */
function useLoad(
  id: number | null,
  requestedRef: RefObject<number | null>,
  onLoaded: (stored: Stored) => void,
  onBusy: (busy: Busy, error?: string) => void,
) {
  useEffect(() => {
    if (id === null || requestedRef.current === id) {
      return
    }
    requestedRef.current = id
    onBusy('loading')
    getJson<LoadedRotation>(`/api/rotations/${id}`)
      .then((loaded) => {
        onLoaded(storedOf(loaded))
        onBusy(null)
        sayUpdated(loaded)
      })
      .catch((failed: unknown) => {
        onBusy(null, messageOf(failed))
        toastError('Could not load the rotation', failed)
      })
  }, [id, requestedRef, onLoaded, onBusy])
}

/** Opening a rotation gave tied members their echo set's current echoes: said once, a line each (none: nothing). */
function sayUpdated(loaded: LoadedRotation) {
  const lines = (loaded.echoSetsUpdated ?? []).map((one) => `${one.name}: ${one.set}`)
  if (lines.length > 0) {
    toastInfo('Echo sets updated', lines.join('\n'))
  }
}

type Details = { type: string; extraInfo: string }

/** The Info tab's fields: the type as the team makes it (Solo, Duo), the extra info, and their setters. */
function fieldsOf(
  details: Details,
  setDetails: (update: (now: Details) => Details) => void,
  teamSize: number,
) {
  return {
    type: typeForTeam(teamSize, details.type),
    extraInfo: details.extraInfo,
    setType: (type: string) => setDetails((now) => ({ ...now, type })),
    setExtraInfo: (extraInfo: string) => setDetails((now) => ({ ...now, extraInfo })),
    teamSize,
  }
}

/** Back to what was last saved, said in a notification. */
function discarding(apply: (stored: Stored) => void, stored: Stored): () => void {
  return () => {
    apply(stored)
    toastSuccess('Changes discarded')
  }
}

/** The editor's state as it would be saved, its text, and `fresh`: that text as the page opened (a new draft's start). */
function useCurrent(sim: Sim) {
  const current = useMemo(() => savedOf(sim), [sim])
  const key = useMemo(() => paramsOf(current).toString(), [current])
  // any change from how a new draft opened (a member, a build, a setting) is already unsaved, as v1
  const [fresh] = useState(key)
  return { current, key, fresh }
}

/**
 * The editor's saved rotation (`/sim/:id`): loads it into the link, tells unsaved changes, saves it (a new one gets its
 * address), discards back to it. The editor's state lives in the page (`EditorParamsProvider`), not the address.
 */
export function useSavedRotation(sim: Sim): SavedRotation {
  const { id: param } = useParams<{ id?: string }>()
  const id = param === undefined ? null : Number(param)
  const navigate = useNavigate()
  const [params, setParams] = useEditorParams()
  const [stored, setStored] = useState<Stored | null>(null)
  const [details, setDetails] = useState<Details>({ type: '', extraInfo: '' })
  const [status, setStatus] = useState<{ busy: Busy; error: string | null }>({ busy: null, error: null })
  const requestedRef = useRef<number | null>(null)
  const avg = params.get('avg')
  const apply = useMemo(
    () => (next: Stored) => {
      setParams(queryOf(next, avg), { replace: true })
      setStored(next)
      setDetails({ type: next.type, extraInfo: next.extraInfo })
    },
    [avg, setParams],
  )
  const onBusy = useMemo(() => (busy: Busy, error?: string) => setStatus({ busy, error: error ?? null }), [])
  useLoad(id, requestedRef, apply, onBusy)
  const { current, key, fresh } = useCurrent(sim)
  const fields = fieldsOf(details, setDetails, sim.team.filter((member) => member !== null).length)
  const save = useSave({
    id,
    details: { type: fields.type, extraInfo: details.extraInfo },
    current,
    key,
    evaluation: sim.timeline?.evaluation ?? null,
    requestedRef,
    setStored,
    onBusy,
    navigate,
  })

  return {
    id,
    ...fields,
    dirty:
      stored === null
        ? sim.rows.length > 0 || key !== fresh || details.type !== '' || details.extraInfo !== ''
        : key !== stored.key || fields.type !== stored.type || details.extraInfo !== stored.extraInfo,
    loading: status.busy === 'loading',
    loaded: stored !== null,
    saving: status.busy === 'saving',
    error: status.error,
    save,
    discard: stored === null ? null : discarding(apply, stored),
    back: () => navigate('/sim'),
  }
}

type SaveInput = {
  id: number | null
  details: { type: string; extraInfo: string }
  current: SavedSim
  key: string
  /** the key the page's last run is kept under on the server, or null with no run */
  evaluation: string | null
  requestedRef: RefObject<number | null>
  setStored: (stored: Stored) => void
  onBusy: (busy: Busy, error?: string) => void
  navigate: ReturnType<typeof useNavigate>
}

/** Saves over the rotation, or creates it and moves the editor to its address. */
function useSave({
  id,
  details,
  current,
  key,
  evaluation,
  requestedRef,
  setStored,
  onBusy,
  navigate,
}: SaveInput): () => void {
  return () => {
    onBusy('saving')
    const body = {
      type: details.type === '' ? null : details.type,
      extraInfo: details.extraInfo,
      sim: current,
      // the page's run of this state: the save reuses it when it matches (the backend checks) and runs otherwise
      evaluation,
    }
    const request =
      id === null
        ? sendJson<LoadedRotation>('POST', '/api/rotations', body)
        : sendJson<LoadedRotation>('PUT', `/api/rotations/${id}`, body)
    request
      .then((saved) => {
        setStored({ ...storedOf(saved), key })
        requestedRef.current = saved.id
        onBusy(null)
        toastSuccess(id === null ? 'Rotation saved' : 'Changes saved')
        if (id === null) {
          // the open tabs (in the address) ride along
          void navigate(`/sim/${saved.id}${window.location.search}`, { replace: true })
        }
      })
      .catch((failed: unknown) => {
        onBusy(null, messageOf(failed))
        toastError('Save failed', failed)
      })
  }
}
