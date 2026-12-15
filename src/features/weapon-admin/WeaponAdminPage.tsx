import { useNavigate, useParams } from 'react-router-dom'
import { findTerm } from '@/lib/terms'
import {
  AdminBack,
  AdminPage,
  EmptyPanel,
  LoadGate,
  PageHeader,
  Tab,
  TabList,
  useTerms,
  EditorList,
} from '@/ui'
import { useWeaponAdmin } from './useWeaponAdmin'
import { WeaponCard } from './WeaponCard'
import './weaponAdmin.css'

/** weaponconf WeaponType: Broadblade, Sword, Pistols, Gauntlets, Rectifier, by the slug of their tab's link */
const TYPES: [number, string][] = [
  [1, 'broadblade'],
  [2, 'sword'],
  [3, 'pistols'],
  [4, 'gauntlets'],
  [5, 'rectifier'],
]
/** the tab that lists every type (/admin/weapons) */
const ALL = 0

/** The tab the link names (/admin/weapons/broadblade); none or an unknown one: All. */
function useTypeTab(): [number, (type: number) => void] {
  const { type: slug } = useParams()
  const navigate = useNavigate()
  const type = TYPES.find(([, one]) => one === slug)?.[0] ?? ALL
  const slugOf = (next: number) => TYPES.find(([one]) => one === next)?.[1]
  return [type, (next) => navigate(next === ALL ? '/admin/weapons' : `/admin/weapons/${slugOf(next) ?? ''}`)]
}

/**
 * Every weapon of the snapshot by type: its lines, its passive at each rank, and the profile the sim reads (color, release order,
 * the passive's always-on stats).
 */
export function WeaponAdminPage() {
  const admin = useWeaponAdmin()
  const { lists } = useTerms()
  const [type, setType] = useTypeTab()
  const colorOf = (weaponType: number) => findTerm(lists, 'weapon_type', weaponType)?.color ?? '#8c8f99'
  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin · Game data" title="Weapons">
        Each weapon as the game has it, its passive's text at each rank, and what the sim needs beside it: the
        passive's always-on stats, which only the server holds.
      </PageHeader>
      <TabList value={String(type)} onChange={(next) => setType(Number(next))} size="sm">
        <Tab value={String(ALL)} label="All" />
        {TYPES.map(([one]) => (
          <Tab
            key={one}
            value={String(one)}
            label={findTerm(lists, 'weapon_type', one)?.name ?? String(one)}
          />
        ))}
      </TabList>
      <LoadGate loaded={admin.loaded}>
        {() => {
          const shown = admin.weapons.filter((weapon) => type === ALL || weapon.weaponType === type)
          return shown.length === 0 ? (
            <EmptyPanel title="No weapons of this type" />
          ) : (
            <EditorList>
              {shown.map((weapon) => (
                <WeaponCard
                  key={`${weapon.id}:${weapon.limited}:${weapon.color}:${weapon.sortIndex}:${JSON.stringify(weapon.passiveStats)}`}
                  weapon={weapon}
                  color={colorOf(weapon.weaponType)}
                  onSave={(body) => admin.save(weapon.id, body)}
                />
              ))}
            </EditorList>
          )
        }}
      </LoadGate>
    </AdminPage>
  )
}
