import { useState } from 'react'
import { sendJson } from '@/lib/api'
import { ECHO_PREFIX, type EchoSkill, type SimEcho } from '@/lib/sim/simEchoes'
import { Badge, TextInput, toastError } from '@/ui'
import './echoSkills.css'

type Props = { echo: SimEcho; onSaved: (echo: SimEcho) => void }

function roleOf(skill: EchoSkill): string {
  switch (skill.role) {
    case 'q':
      return 'Q press'
    case 'body':
      return 'Body, stage 1'
    case 'stage':
      return `Stage ${skill.stage}`
    default:
      return 'Body skill'
  }
}

type RowProps = { skill: EchoSkill; onName: (name: string) => void }

/** One skill: its id, what it is, whether the sim's dropdown offers it, and its name (Enter or leaving the field saves). */
function SkillRow({ skill, onName }: RowProps) {
  const [text, setText] = useState(skill.name ?? '')
  const save = () => {
    if (text.trim() !== (skill.name ?? '')) {
      onName(text.trim())
    }
  }
  return (
    <div className="echo-skill-row">
      <span className="echo-skill-id">{skill.skill}</span>
      <span className="echo-skill-role">{roleOf(skill)}</span>
      <span className="echo-skill-tag">{skill.row && <Badge variant="neutral" label="Sim row" />}</span>
      <span className="echo-skill-prefix">{ECHO_PREFIX}</span>
      <span
        className="echo-skill-name"
        onBlur={save}
        onKeyDown={(event) => (event.key === 'Enter' ? save() : undefined)}
      >
        <TextInput
          label={`Name of skill ${skill.skill}`}
          isLabelHidden
          size="sm"
          width="100%"
          placeholder={skill.unnamed}
          value={text}
          onChange={setText}
        />
      </span>
    </div>
  )
}

/**
 * An echo's skills: its Q press, then each skill of its body. Naming one names its row in the sim (after the Echo
 * prefix); an empty name goes back to the unnamed one shown as the placeholder.
 */
export function EchoSkills({ echo, onSaved }: Props) {
  const name = (skill: number, text: string) => {
    sendJson<SimEcho>('PUT', `/api/admin/echoes/${echo.id}/skills/${skill}/name`, { name: text })
      .then(onSaved)
      .catch((failure: unknown) => toastError('Could not save the name', failure))
  }
  return (
    <div className="echo-skills">
      {echo.skills.map((skill) => (
        <SkillRow
          key={`${skill.skill}:${skill.name ?? ''}`}
          skill={skill}
          onName={(text) => name(skill.skill, text)}
        />
      ))}
    </div>
  )
}
