import type { CSSProperties } from 'react'
import { enemyStatLines } from '@/lib/sim/simEnemy'
import type { SimEnemy, SimTimeline } from '@/lib/sim/simTypes'
import { findTerm } from '@/lib/terms'
import { useTerms } from '@/ui'
import { StatLines } from './StatLines'

/** The run's enemy (a row of the backend's enemy table): its name, level, element and life; -1 life is infinite. */
function EnemyHead({ enemy }: { enemy: SimEnemy }) {
  const { lists } = useTerms()
  const element = enemy.element === null ? null : findTerm(lists, 'element', enemy.element)
  const life = enemy.lifeMax < 0 ? '∞' : enemy.lifeMax.toLocaleString('en-US')
  return (
    <div className="sim-state-enemy">
      <span className="sim-state-enemy-name">{enemy.name}</span>
      <span className="sim-state-enemy-facts">
        Lv {enemy.level}
        {element !== null && element !== undefined && (
          <span style={{ color: element.color } as CSSProperties}> · {element.name}</span>
        )}
        {' · '}HP {life}
      </span>
    </div>
  )
}

/** The Enemy page's top: who the enemy is, then its stats at the frame. */
export function EnemyStats({ timeline, frame }: { timeline: SimTimeline; frame: number }) {
  return (
    <>
      {timeline.enemy !== undefined && <EnemyHead enemy={timeline.enemy} />}
      <StatLines head="Stats" groups={[enemyStatLines(timeline.enemyStats, frame)]} />
    </>
  )
}
