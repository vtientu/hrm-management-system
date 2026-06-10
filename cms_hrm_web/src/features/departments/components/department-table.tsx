import * as React from 'react'
import { Pencil, Trash2, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { DataTable, type DataTableColumn } from '@/components/shared/data-table'
import { ConfirmDialog } from '@/components/shared/confirm-dialog'
import { useDebounce } from '@/lib/hooks/use-debounce'
import { DepartmentForm } from './department-form'
import { useDepartments, useDeleteDepartment } from '../hooks/use-departments'
import type { DepartmentDto } from '@/types/api'

export function DepartmentTable() {
  const [search, setSearch] = React.useState('')
  const [sheetOpen, setSheetOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<DepartmentDto | undefined>()
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const debouncedSearch = useDebounce(search)
  const { data = [], isLoading } = useDepartments(debouncedSearch || undefined)
  const deleteMutation = useDeleteDepartment()

  function openEdit(dept: DepartmentDto) {
    setEditing(dept)
    setSheetOpen(true)
  }

  function openCreate() {
    setEditing(undefined)
    setSheetOpen(true)
  }

  const deleteTarget = data.find((d) => d.id === deleteId)

  const columns = React.useMemo<DataTableColumn<DepartmentDto>[]>(() => [
    { key: 'code', header: 'Mã', cell: (r) => <span className="font-mono text-xs">{r.code}</span> },
    { key: 'name', header: 'Tên phòng ban', cell: (r) => <span className="font-medium">{r.name}</span> },
    { key: 'desc', header: 'Mô tả', cell: (r) => <span className="text-muted-foreground">{r.description ?? '—'}</span> },
    {
      key: 'count',
      header: 'Nhân viên',
      className: 'text-center',
      cell: (r) => <span className="block text-center">{r.employeeCount}</span>,
    },
    {
      key: 'actions',
      header: '',
      className: 'w-20',
      cell: (r) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <Button variant="ghost" size="icon-sm" onClick={() => openEdit(r)} title="Chỉnh sửa">
            <Pencil className="size-3.5" />
          </Button>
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
      <div className="flex items-center gap-3">
        <Input
          placeholder="Tìm theo tên hoặc mã..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-xs"
        />
        <Button onClick={openCreate} className="ml-auto gap-1.5">
          <Plus className="size-4" />
          Thêm phòng ban
        </Button>
      </div>

      <DataTable columns={columns} data={data} loading={isLoading} emptyText="Chưa có phòng ban nào" />

      <DepartmentForm open={sheetOpen} onOpenChange={setSheetOpen} defaultValues={editing} />

      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={(open) => !open && setDeleteId(null)}
        title="Xóa phòng ban"
        description={`Bạn có chắc muốn xóa phòng ban "${deleteTarget?.name}"? Hành động này không thể hoàn tác.`}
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
