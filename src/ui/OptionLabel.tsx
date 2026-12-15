import './optionLabel.css'

type Props = {
  label: string | undefined
  /** an image's address; undefined: the option has none */
  icon?: string | null | undefined
  color?: string | null | undefined
  count?: number | undefined
}

/** v1's entity label in a dropdown (the option and the picked value): the icon, the name in its color, a count. */
export function OptionLabel({ label, icon, color, count }: Props) {
  return (
    <span className="ent-opt" style={color ? { color } : {}}>
      {icon && <img className="ent-opt-icon" src={icon} alt="" />}
      <span className="ent-opt-name">{label}</span>
      {count !== undefined && <span className="wl-chip-n ent-opt-count">{count}</span>}
    </span>
  )
}
