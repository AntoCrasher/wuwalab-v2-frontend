/** the link's flag that turns the second-form row darkening off (on unless it is set) */
export const PLAIN_ROWS_FLAG = 'plainrows'

/** the link's flag that keeps the row a run stands on in the middle of the view */
export const LOCK_PROGRESS_FLAG = 'lockprogress'

/** the link's flag that shows the loop markers among the rows and on the timeline */
export const LOOP_MARKERS_FLAG = 'loopmarkers'

/** the link's list of the editor table's hidden columns (`HIDEABLE_COLUMNS` keys, `,` between) */
export const HIDDEN_COLUMNS_PARAM = 'hidecols'

/** the link's list of the row note kinds not shown (`WARNING_KINDS` keys, or `all`) */
export const HIDDEN_WARNINGS_PARAM = 'nowarn'

/** The editor table's columns a reader can hide, in table order: the key, its head, and its place among a row's cells. */
export const HIDEABLE_COLUMNS = [
  ['swap', 'SwapF', 4],
  ['cancel', 'CancelF', 5],
  ['canceltype', 'Cancel', 6],
  ['time', 'Time', 8],
  ['length', 'Length', 9],
  ['dmg', 'DMG', 10],
  ['concerto', 'Concerto', 11],
  ['energy', 'Energy', 12],
  ['offtune', 'Off-Tune', 13],
  ['forte', 'Forte', 14],
] as const

/** The kinds of row note that are not errors: the key (`SimWarning.kind`), its name and what it says. */
export const WARNING_KINDS = [
  ['warning', 'Did not happen', 'Something the row asked for did not happen: its cancel, or its Outro.'],
  ['delay', 'Delayed', 'The row started later than it first could: a cooldown or a window held it.'],
  [
    'state',
    'Waited on state',
    'The row waited for landing, a gauge or the attack before, plus the reaction time.',
  ],
  ['late', 'Late', 'The row started after the cast before it opened its chain window.'],
  ['build', 'Energy Regen', 'The Energy Regen the rotation asks of the echoes.'],
] as const

export const ALL_WARNINGS = 'all'

/** the link's flag that opens the Settings tab's reaction time of each kind of wait */
export const REACTIONS_OPEN_FLAG = 'waits'

/** the link's flag that opens the Display settings' column switches */
export const COLUMNS_OPEN_FLAG = 'cols'

/** the link's flag that opens the Display settings' switch for each warning kind */
export const WARNINGS_OPEN_FLAG = 'warns'
