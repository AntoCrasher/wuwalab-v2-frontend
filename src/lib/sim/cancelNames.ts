/** what each type is called on its chip */
const LABELS: Record<string, string> = {
  cancel: 'CANCEL',
  icancel: 'ICANCEL',
  dash: 'DASH',
  idash: 'IDASH',
  jump: 'JUMP',
  ijump: 'IJUMP',
  buffer: 'BUFFER',
  hold: 'HOLD',
  spread: 'SPREAD',
  snip: 'SNIP',
  photo1: '1 PHOTO',
  photo2: '2 PHOTOS',
  photo3: '3 PHOTOS',
  walk: 'WALK',
  landroll: 'LAND ROLL',
  rcc: 'RCC',
  jcc: 'JCC',
}

/** what each type is, in the menu (Anton's wording for the cancels, 2026-12-08) */
export const CANCEL_LINES: Record<string, string> = {
  cancel: 'Normal Cancel',
  icancel: 'Instant Cancel',
  dash: 'Dash Cancel',
  idash: 'Instant Dash Cancel',
  jump: 'Jump Cancel',
  ijump: 'Instant Jump Cancel',
  buffer: 'Hold the key through the swap',
  hold: 'Keep the key down',
  spread: 'Two taps',
  snip: 'Three taps',
  photo1: 'Tap: one part',
  photo2: 'Hold into the second part',
  photo3: 'Hold into all three parts',
}

export const cancelLabel = (type: string) => LABELS[type] ?? type.toUpperCase()

/** the type's color (src/ui/cancel) */
export const cancelColor = (type: string) => `var(--color-cancel-${type})`
