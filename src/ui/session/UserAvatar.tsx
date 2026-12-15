import { Avatar } from '@astryxdesign/core/Avatar'

type Props = { avatarUrl: string | null; displayName: string; className: string }

/** v1's UserAvatar: the Discord picture, or the initials when there is none or it is dead. The class sizes it. */
export function UserAvatar({ avatarUrl, displayName, className }: Props) {
  return (
    <Avatar
      {...(avatarUrl === null ? {} : { src: avatarUrl })}
      name={displayName === '' ? '?' : displayName}
      tooltip={false}
      className={`wl-avatar ${className}`}
    />
  )
}
