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
    title: 'Abilities',
    desc: 'How each character page lists and measures its abilities: hidden, sections, order, setup played before.',
  },
  {
    href: '/admin/cancels',
    title: 'Cancels',
    desc: 'Which cancels each ability offers, with its priority changes, hit commits and the earliest cancel.',
  },
  {
    href: '/sim',
    title: 'Simulator',
    desc: 'A rotation played on the engine: the table, the real-clock timeline of casts, hits and hitlag, and the event log.',
  },
  {
    href: '/admin/buffs',
    title: 'Buff catalog',
    desc: 'Name the buffs of the game and write what each does, with the v1 names as suggestions to check.',
  },
  {
    href: '/admin/weapons',
    title: 'Weapons',
    desc: "Every weapon's lines and passive at each rank, the passive's always-on stats, and whether the sim plays it right.",
  },
  {
    href: '/admin/echoes',
    title: 'Echoes',
    desc: 'Every imported echo: what its Q press casts, its body skill, its cooldown and whether it casts in the air.',
  },
  {
    href: '/admin/colors',
    title: 'Colors',
    desc: 'The color of every element, weapon type, damage type, subtype, scaling and skill genre.',
  },
  {
    href: '/admin/game/1501',
    title: 'Game data',
    desc: 'Imported skills, montages, bullets, damage rows and buffs, exactly as the game has them.',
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
