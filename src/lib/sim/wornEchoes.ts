import type { EchoOption } from '@/lib/echo/echoOptions'
import type { SimEcho } from './simEchoes'

/**
 * The echoes a build can wear as its main one: each imported echo, then every other monster that casts the same skill
 * (a Nightmare one) under its own id, name and icon, playing as that echo does.
 */
export function wornEchoes(echoes: SimEcho[], options: EchoOption[]): SimEcho[] {
  const bySkill = new Map(echoes.map((echo) => [echo.id, echo]))
  const others = options.flatMap((option) => {
    const played = option.skill === option.id ? undefined : bySkill.get(option.skill)
    return played === undefined
      ? []
      : [
          {
            ...played,
            id: option.id,
            name: option.name,
            gameName: option.name,
            headIcon: option.headIcon,
            color: option.color ?? played.color,
          },
        ]
  })
  return [...echoes, ...others]
}
