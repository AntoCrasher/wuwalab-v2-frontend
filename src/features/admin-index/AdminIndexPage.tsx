import { AdminPage, ClickableCard, PageHeader } from '@/ui'
import './adminIndex.css'

const TILES = [
  {
    href: '/admin/characters',
    title: 'Character Editor',
    desc: 'Characters and their abilities: the path of montages each one plays, its hits and its swap blocks.',
  },
  {
    href: '/admin/abilities',
    title: 'Character Abilities',
    desc: 'How each character page lists and measures its abilities: hidden, sections, order, setup played before.',
  },
  {
    href: '/admin/echoes',
    title: 'Echo Editor',
    desc: 'Every imported echo: what its Q press casts, its element, and the names of its skills as the sim lists them.',
  },
  {
    href: '/admin/echo-abilities',
    title: 'Echo Abilities',
    desc: 'How each echo page lists and measures its skills: its frame entries, what each starts from, and simulating them.',
  },
  {
    href: '/admin/cancels',
    title: 'Cancels',
    desc: 'Which cancels each ability offers, with its priority changes, hit commits and the earliest cancel.',
  },
  {
    href: '/admin/weapons',
    title: 'Weapons',
    desc: "Every weapon's lines and passive at each rank, the passive's always-on stats, and whether the sim plays it right.",
  },
  {
    href: '/admin/buffs',
    title: 'Buff Catalog',
    desc: 'Name the buffs of the game and write what each does, with the v1 names as suggestions to check.',
  },
  {
    href: '/admin/colors',
    title: 'Colors',
    desc: 'The color of every element, weapon type, damage type, subtype, scaling and skill genre.',
  },
  {
    href: '/admin/game/1501',
    title: 'Game Data',
    desc: 'Imported skills, montages, bullets, damage rows and buffs, exactly as the game has them.',
  },
  {
    href: '/admin/users',
    title: 'Users',
    desc: 'Every account, with its rotations and echo sets, and who is a moderator or a beta tester.',
  },
  {
    href: '/admin/styleguide',
    title: 'Styleguide',
    desc: 'Every control of the site in its variants, sizes and states: the look every page uses.',
  },
  {
    href: '/admin/site-settings',
    title: 'Site Settings',
    desc: 'Switches that control the site itself: how many rotations are calculated at once.',
  },
  {
    href: '/admin/lookup',
    title: 'Rotation Lookup',
    desc: 'Every rotation with its figures, the ones holding a row or a cancel, and bulk recalculating and publishing.',
  },
  {
    href: '/admin/outdated',
    title: 'Outdated Rotations',
    desc: 'The stored results that no longer match the engine: what changed, and keeping the new ones.',
  },
]

export function AdminIndexPage() {
  return (
    <AdminPage>
      <PageHeader kicker="Admin" title="Admin">
        Editors and game data.
      </PageHeader>
      <div className="ai-grid">
        {TILES.map((tile) => (
          <ClickableCard key={tile.href} label={tile.title} href={tile.href} padding={4}>
            <span className="ai-title">{tile.title}</span>
            <span className="ai-desc">{tile.desc}</span>
          </ClickableCard>
        ))}
      </div>
    </AdminPage>
  )
}
