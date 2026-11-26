import './diamond.css'

export function Diamond({ className }: { className?: string }) {
  return <span className={className ? `wl-diamond ${className}` : 'wl-diamond'} aria-hidden="true" />
}
