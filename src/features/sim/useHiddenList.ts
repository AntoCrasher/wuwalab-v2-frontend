import { useUrlParam } from '@/ui'

/** A `,` list in the link (hidden columns, hidden note kinds): its keys, and switching one key in or out. */
export function useHiddenList(param: string): [string[], (key: string, hidden: boolean) => void] {
  const [text, setText] = useUrlParam<string>(param, '')
  const keys = text === '' ? [] : text.split(',')
  const set = (key: string, hidden: boolean) =>
    setText([...keys.filter((one) => one !== key), ...(hidden ? [key] : [])].join(','))
  return [keys, set]
}
