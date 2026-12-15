import { AdminBack, AdminPage, LoadGate, PageHeader, Pagination, Tab, TabList, TextInput } from '@/ui'
import { BUCKETS, BUCKET_LABELS } from './adminUsersTypes'
import { useAdminUsers } from './useAdminUsers'
import { UserTable } from './UserTable'
import './adminUsers.css'

/** v1's admin Users page: every account, searched and filtered by role, with the moderator and beta switches. */
export function AdminUsersPage() {
  const users = useAdminUsers()
  const counts = users.loaded.state === 'ready' ? users.loaded.data.counts : null
  return (
    <AdminPage>
      <AdminBack />
      <PageHeader kicker="Admin" title="Users">
        Every account, copied from v1. The admin role is set from the server&apos;s console.
      </PageHeader>
      <div className="au-search">
        <TextInput
          label="Search"
          isLabelHidden
          value={users.q}
          placeholder="Name, handle, email, Discord id or #id"
          onChange={users.search}
        />
      </div>
      <TabList value={users.role} onChange={users.pick} size="sm">
        {BUCKETS.map((bucket) => (
          <Tab
            key={bucket}
            value={bucket}
            label={counts === null ? BUCKET_LABELS[bucket] : `${BUCKET_LABELS[bucket]} ${counts[bucket]}`}
          />
        ))}
      </TabList>
      <LoadGate loaded={users.loaded}>
        {(page) => (
          <>
            <UserTable users={page.rows.map((row) => users.edited[row.id] ?? row)} onFlags={users.setFlags} />
            {page.pageCount > 1 && (
              <Pagination page={users.page} totalPages={page.pageCount} onChange={users.turn} size="sm" />
            )}
          </>
        )}
      </LoadGate>
    </AdminPage>
  )
}
