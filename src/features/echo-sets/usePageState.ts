import { useUrlParam } from '@/ui'

/** What the Echo Sets page shows, in its link: the open character (none: the grid) and its open cards. */
export function usePageState() {
  const [character, setCharacter] = useUrlParam<string>('character', '')
  const [open, setOpen] = useUrlParam<string>('open', '')
  const openIds =
    open === ''
      ? []
      : open
          .split(',')
          .map(Number)
          .filter((id) => id > 0)
  return {
    character: Number(character) || null,
    pick: (id: number | null) => {
      setOpen('')
      setCharacter(id === null ? '' : String(id))
    },
    isOpen: (id: number) => openIds.includes(id),
    toggle: (id: number) =>
      setOpen((openIds.includes(id) ? openIds.filter((one) => one !== id) : [...openIds, id]).join(',')),
  }
}

export type PageState = ReturnType<typeof usePageState>
