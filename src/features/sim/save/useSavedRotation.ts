import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getJson } from '@/lib/api'
import type { PublishedFacts, PublishState, RotationRights } from '@/lib/publishing'
import { NOT_VERIFIED, type Seen, type Verification } from '@/lib/verification'
import { toastError, toastInfo, toastSuccess } from '@/ui'
import { useEditorParams } from '../editorParams'
import type { useSim } from '../useSim'
import { paramsOf, savedOf, type LoadedRotation } from './savedRotation'
import { messageOf, storedOf, type Busy, type Stored } from './storedRotation'
import { NO_INFO, sameInfo, type RotationInfo } from './rotationInfo'
import { useSave, useSaveInfo, videoChangeAllowed } from './useSave'

type Sim = ReturnType<typeof useSim>

export type SavedRotation = {
  /** the saved rotation's id, null for a new one (`/sim/new`) */
  id: number | null
  /** its type is Solo or Duo for a team of one or two (whatever was picked), else the pick ('' for none) */
  info: RotationInfo
  setInfo: (changed: Partial<RotationInfo>) => void
  /** null for a new rotation, or before it is loaded */
  state: PublishState | null
  publishedAt: string | null
  access: RotationRights | null
  setPublished: (facts: PublishedFacts) => void
  verification: Verification
  setVerification: (verification: Verification) => void
  /** what its stored copy has published and as video: what a moderator judges */
  saved: Seen
  /** everything typed is saved: the rotation's id, or null when the save failed */
  ready: () => Promise<number | null>
  /** the team's members: one or two lock the type to Solo or Duo */
  teamSize: number
  /** something is unsaved: the contents or the info (a new one: anything in it) */
  dirty: boolean
  /** the contents differ from what was last saved: saving them runs the rotation, the info alone does not */
  contentsDirty: boolean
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
  onLoaded: (loaded: LoadedRotation) => void,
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
        onLoaded(loaded)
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

/** The rotation as last loaded or saved, loaded from its address, and putting it into the editor. */
function useStored(id: number | null) {
  const [info, setInfo] = useState<RotationInfo>(NO_INFO)
  const [params, setParams] = useEditorParams()
  const [stored, setStored] = useState<Stored | null>(null)
  const [status, setStatus] = useState<{ busy: Busy; error: string | null }>({ busy: null, error: null })
  const requestedRef = useRef<number | null>(null)
  const avg = params.get('avg')
  const apply = useMemo(
    () => (next: Stored) => {
      setParams(queryOf(next, avg), { replace: true })
      setStored(next)
      setInfo(next.info)
    },
    [avg, setParams],
  )
  const onLoaded = useMemo(() => (loaded: LoadedRotation) => apply(storedOf(loaded)), [apply])
  const onBusy = useMemo(() => (busy: Busy, error?: string) => setStatus({ busy, error: error ?? null }), [])
  useLoad(id, requestedRef, onLoaded, onBusy)
  return { info, setInfo, stored, setStored, apply, status, onBusy, requestedRef }
}

/**
 * The editor's saved rotation (`/sim/:id`): loads it into the link, tells unsaved changes, saves it (a new one gets its
 * address), discards back to it. The editor's state lives in the page (`EditorParamsProvider`), not the address.
 */
export function useSavedRotation(sim: Sim): SavedRotation {
  const { id: param } = useParams<{ id?: string }>()
  const id = param === undefined ? null : Number(param)
  const navigate = useNavigate()
  const { info, setInfo, stored, setStored, apply, status, onBusy, requestedRef } = useStored(id)
  const { current, key, fresh } = useCurrent(sim)
  const teamSize = sim.team.filter((member) => member !== null).length
  const shown = { ...info, type: typeForTeam(teamSize, info.type) }
  const saveAll = useSave({
    id,
    info: shown,
    typed: info,
    current,
    key,
    evaluation: sim.timeline?.evaluation ?? null,
    requestedRef,
    setStored,
    onBusy,
    navigate,
  })

  const saveInfo = useSaveInfo({ stored, info: shown, typed: info, setStored, onBusy })
  const contentsDirty = stored === null ? sim.rows.length > 0 || key !== fresh : key !== stored.key
  const dirty = contentsDirty || !sameInfo(info, stored?.info ?? NO_INFO)
  const send = contentsDirty || stored === null ? saveAll : saveInfo
  const save = async () => ((await videoChangeAllowed(stored, info)) ? send() : null)

  return {
    id,
    info: shown,
    setInfo: (changed) => setInfo((now) => ({ ...now, ...changed })),
    state: stored?.state ?? null,
    publishedAt: stored?.publishedAt ?? null,
    access: stored?.access ?? null,
    setPublished: ({ state, publishedAt, verification }) =>
      setStored((now) => now && { ...now, state, publishedAt, verification }),
    verification: stored?.verification ?? NOT_VERIFIED,
    setVerification: (verification) => setStored((now) => now && { ...now, verification }),
    saved: { publishedAt: stored?.publishedAt ?? null, videoUrl: stored?.info.videoUrl.trim() || null },
    ready: async () => (dirty ? await save() : id),
    teamSize,
    dirty,
    contentsDirty,
    loading: status.busy === 'loading',
    loaded: stored !== null,
    saving: status.busy === 'saving',
    error: status.error,
    save: () => void save(),
    discard: stored === null ? null : discarding(apply, stored),
    back: () => navigate('/sim'),
  }
}
