import { createContext } from 'react'

/**
 * The toolbar's Avg. crit (v1's avgCrit, on by default): on, each hit's damage is its crit-rate average; off, every
 * hit crits (DamageCalculator: x Crit DMG). The engine sends both; the table shows the one picked.
 */
export const AvgCritContext = createContext(true)
