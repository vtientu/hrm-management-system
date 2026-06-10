import * as React from 'react'
import { Link } from '@tanstack/react-router'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { StatusBadge } from '@/components/shared/status-badge'
import { Pagination } from '@/components/shared/pagination'
import { useDebounce } from '@/lib/hooks/use-debounce'
import { EmployeeFiltersBar } from './employee-filters'
import { EmployeeForm } from './employee-form'
import { useEmployees, useDeleteEmployee } from '../hooks/use-employees'
import type { EmployeeDto } from '@/types/api'
import type { EmployeeFilters } from '../api/employee-api'

const PAGE_SIZE = 20

export function EmployeeTable() {
  const [filters, setFilters] = React.useState<EmployeeFilters>({ page: 1, pageSize: PAGE_SIZE })
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const debouncedSearch = useDebounce(filters.search)
  const queryFilters: EmployeeFilters = { ...filters, search: debouncedSearch }

  const { data, isLoading } = useEmployees(queryFilters)
  const deleteMutation = useDeleteEmployee()

  const items = data?.data ?? []
  const total = data?.pagination?.total ?? 0
  const page = data?.pagination?.page ?? 1
  const totalPages = data?.pagination?.totalPages ?? 1

  function updateFilter(patch: Partial<EmployeeFilters>) {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  const deleteTarget = items.find((e) => e.id === deleteId)

  const columns = React.useMemo<DataTableColumn<EmployeeDto>[]>(() => [
    {
      key: 'code',
      header: 'Mã NV',
      className: 'w-24',
      cell: (r) => <span className="font-mono text-xs">{r.employeeCode}</span>,
    },
    {
      key: 'name',
      header: 'Họ tên',
      cell: (r) => (
        <Link
          to="/employees/$employeeId"
          params={{ employeeId: r.id }}
          className="font-medium text-primary hover:underline"
        >
          {r.fullName}
        </Link>
      ),
    },
    { key: 'email', header: 'Email', cell: (r) => <span className="text-muted-foreground">{r.email}</span> },
    { key: 'dept', header: 'Phòng ban', cell: (r) => r.departmentName },
    {
      key: 'status',
      header: 'Trạng thái',
      className: 'w-28',
      cell: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-20',
      cell: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Link
            to="/employees/$employeeId"
            params={{ employeeId: r.id }}
            title="Xem chi tiết"
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"
          >
            <Pencil className="size-3.5" />
          </Link>
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive hover:text-destructive"
            onClick={() => setDeleteId(r.id)}
            title="Xóa"
          >
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      ),
    },
  ], [])

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <EmployeeFiltersBar filters={filters} onChange={updateFilter} />
        <Button onClick={() => setSheetOpen(true)} className="ml-auto gap-1.5">
          <Plus className="size-4" />
          Thêm nhân viên
        </Button>
      </div>

      <DataTable columns={columns} data={items} loading={isLoading} emptyText="Chưa có nhân viên nào" />

      <Pagination
        page={page}
        totalPages={totalPages}
        total={total}
        itemLabel="nhân viên"
        onPageChange={(p) => updateFilter({ page: p })}
      />

      <EmployeeForm open={sheetOpen} onOpenChange={setSheetOpen} />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Xóa nhân viên"
        description={`Bạn có chắc muốn xóa nhân viên "${deleteTarget?.fullName}"? Hành động này không thể hoàn tác.`}
        loading={deleteMutation.isPending}
        onConfirm={() => {
          if (deleteId) {
            deleteMutation.mutate(deleteId, { onSuccess: () => setDeleteId(null) })
          }
        }}
      />
    </div>
  )
}
