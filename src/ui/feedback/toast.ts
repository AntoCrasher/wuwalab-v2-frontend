import { createElement } from 'react'
import type { useToast } from '@astryxdesign/core/Toast'
import { ToastCard } from './ToastCard'

/** `info`: something the page did by itself that is worth saying (a rotation's echo sets were updated on opening) */
export type ToastKind = 'success' | 'info' | 'error'
type ToastMessage = { kind: ToastKind; title: string; message?: string }
type Show = ReturnType<typeof useToast>

const SUCCESS_MS = 4000
/** a notice names things to read: it stays longer */
const INFO_MS = 9000

let show: Show | null = null
const waiting: ToastMessage[] = []

function draw(toast: ToastMessage, showToast: Show): void {
  const stays = toast.kind === 'error'
  showToast({
    type: stays ? 'error' : 'info',
    body: toast.title,
    isAutoHide: !stays,
    ...(stays ? {} : { autoHideDuration: toast.kind === 'info' ? INFO_MS : SUCCESS_MS }),
    renderContent: ({ dismiss }) => createElement(ToastCard, { ...toast, onClose: dismiss }),
  })
}

function notify(toast: ToastMessage): void {
  if (show === null) {
    waiting.push(toast)
    return
  }
  draw(toast, show)
}

export function toastSuccess(title: string): void {
  notify({ kind: 'success', title })
}

/** A notice in the accent color: a title and, under it, its lines (one per line of `message`). */
export function toastInfo(title: string, message?: string): void {
  notify({ kind: 'info', title, ...(message === undefined ? {} : { message }) })
}

export function toastError(title: string, error: unknown): void {
  notify({ kind: 'error', title, message: error instanceof Error ? error.message : String(error) })
}

export function attachToasts(showToast: Show | null): void {
  show = showToast
  if (showToast !== null) {
    waiting.splice(0).forEach((toast) => draw(toast, showToast))
  }
}
