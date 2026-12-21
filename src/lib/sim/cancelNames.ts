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
  blades0: '0 BLADES',
  blades1: '1 BLADE',
  blades2: '2 BLADES',
  blades3: '3 BLADES',
  lv1: 'LV1',
  lv2: 'LV2',
  lv3: 'LV3',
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
  blades1: 'Hold until 1 Snowforged Blade is spent',
  blades2: 'Hold until 2 are spent',
  blades3: 'Hold until all 3 are spent',
  lv1: 'Tap: charge level 1',
  lv2: 'Hold until charge level 2',
  lv3: 'Hold until charge level 3',
}

export const cancelLabel = (type: string) => LABELS[type] ?? type.toUpperCase()

/** the type's color (src/ui/cancel) */
export const cancelColor = (type: string) => `var(--color-cancel-${type})`
