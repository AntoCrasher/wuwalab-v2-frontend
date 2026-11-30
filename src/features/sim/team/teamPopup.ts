/**
 * The popups a team card opens: the character picker, the weapon picker, the S list, the R list, the main echo picker,
 * the stored echo sets to load, saving one.
 */
export type Popup = 'character' | 'weapon' | 'sequence' | 'rank' | 'echo' | 'load' | 'save'

/** The one popup open on the team cards: on which slot, which. Opening one closes any other. */
export type OpenPopup = { slot: number; popup: Popup } | null
