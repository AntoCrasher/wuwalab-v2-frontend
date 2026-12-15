import { EmptyPanel, Switch, Table, UserAvatar, pixel, proportional, type TableColumn } from '@/ui'
import type { UserRow } from './adminUsersTypes'

type Row = UserRow & Record<string, unknown>
type Flags = { moderator?: boolean; beta?: boolean }
type Props = { users: UserRow[]; onFlags: (user: UserRow, flags: Flags) => void }

const day = (stamp: string | null) => (stamp === null ? '-' : stamp.slice(0, 10))

function roleColumns(onFlags: Props['onFlags']): TableColumn<Row>[] {
  return [
    {
      key: 'moderator',
      header: 'Moderator',
      width: pixel(100),
      renderCell: (user) => (
        <Switch
          label="Moderator"
          isLabelHidden
          value={user.roles.includes('ROLE_MODERATOR')}
          onChange={(on: boolean) => onFlags(user, { moderator: on })}
        />
      ),
    },
    {
      key: 'beta',
      header: 'Beta',
      width: pixel(80),
      renderCell: (user) => (
        <Switch
          label="Beta tester"
          isLabelHidden
          value={user.roles.includes('ROLE_BETA_TESTER')}
          onChange={(on: boolean) => onFlags(user, { beta: on })}
        />
      ),
    },
  ]
}

function columns(onFlags: Props['onFlags']): TableColumn<Row>[] {
  return [
    {
      key: 'id',
      header: 'Id',
      width: pixel(70),
      renderCell: (user) => <span className="wl-mono">{user.id}</span>,
    },
    {
      key: 'displayName',
      header: 'Account',
      width: proportional(2),
      renderCell: (user) => (
        <span className="au-account">
          <UserAvatar avatarUrl={user.avatarUrl} displayName={user.displayName} className="au-avatar" />
          <span>{user.displayName}</span>
          {user.username !== null && <span className="au-handle">@{user.username}</span>}
          {user.roles.includes('ROLE_ADMIN') && <span className="au-admin">Admin</span>}
        </span>
      ),
    },
    { key: 'email', header: 'Email', width: proportional(2), renderCell: (user) => user.email },
    ...roleColumns(onFlags),
    {
      key: 'rotationCount',
      header: 'Rotations',
      width: pixel(90),
      align: 'end',
      renderCell: (user) => user.rotationCount,
    },
    {
      key: 'echoSetCount',
      header: 'Echo sets',
      width: pixel(90),
      align: 'end',
      renderCell: (user) => user.echoSetCount,
    },
    { key: 'createdAt', header: 'Joined', width: pixel(110), renderCell: (user) => day(user.createdAt) },
    {
      key: 'lastLoginAt',
      header: 'Last sign-in',
      width: pixel(110),
      renderCell: (user) => day(user.lastLoginAt),
    },
  ]
}

export function UserTable({ users, onFlags }: Props) {
  if (users.length === 0) {
    return <EmptyPanel title="No accounts found" detail="Try another search or another role." />
  }
  return <Table<Row> data={users as Row[]} columns={columns(onFlags)} idKey="id" density="compact" hasHover />
}
