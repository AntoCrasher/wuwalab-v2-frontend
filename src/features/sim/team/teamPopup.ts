/** The popups a team card opens: the character picker, the weapon picker, the S list, the R list, the main echo picker. */
export type Popup = 'character' | 'weapon' | 'sequence' | 'rank' | 'echo'

/** The one popup open on the team cards: on which slot, which. Opening one closes any other. */
export type OpenPopup = { slot: number; popup: Popup } | null
