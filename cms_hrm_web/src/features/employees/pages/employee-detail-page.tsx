import * as React from 'react'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { StatusBadge } from '@/components/shared/status-badge'
import { EmployeeForm } from '@/features/employees/components/employee-form'
import { useEmployee } from '@/features/employees/hooks/use-employees'

const routeApi = getRouteApi('/_auth/employees/$employeeId')

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value ?? '—'}</p>
    </div>
  )
}

const GENDER_LABEL: Record<string, string> = { Male: 'Nam', Female: 'Nữ', Other: 'Khác' }
const formatDate = (d?: string) => (d ? new Date(d).toLocaleDateString('vi-VN') : '—')

export function EmployeeDetailPage() {
  const { employeeId } = routeApi.useParams()
  const navigate = useNavigate()
  const { data, isLoading } = useEmployee(employeeId)
  const [editOpen, setEditOpen] = React.useState(false)

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {Array.from({ length: 9 }).map((_, i) => (
            <Skeleton key={i} className="h-12" />
          ))}
        </div>
      </div>
    )
  }

  if (!data) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-muted-foreground">Không tìm thấy nhân viên</p>
        <Button variant="outline" onClick={() => navigate({ to: '/employees' })}>
          Quay lại danh sách
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => navigate({ to: '/employees' })}
          title="Quay lại"
        >
          <ArrowLeft className="size-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{data.fullName}</h1>
          <p className="text-sm text-muted-foreground">{data.employeeCode}</p>
        </div>
        <StatusBadge status={data.status} />
        <Button onClick={() => setEditOpen(true)} className="gap-1.5">
          <Pencil className="size-4" />
          Chỉnh sửa
        </Button>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Thông tin cá nhân
        </h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
          <DetailRow label="Họ" value={data.lastName} />
          <DetailRow label="Tên" value={data.firstName} />
          <DetailRow label="Ngày sinh" value={formatDate(data.dateOfBirth)} />
          <DetailRow label="Giới tính" value={GENDER_LABEL[data.gender]} />
          <DetailRow label="Email" value={data.email} />
          <DetailRow label="Số điện thoại" value={data.phoneNumber} />
          <DetailRow label="Địa chỉ" value={data.address} />
        </div>
      </div>

      <div className="rounded-lg border bg-card p-6">
        <h2 className="mb-4 text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          Thông tin công việc
        </h2>
        <div className="grid grid-cols-2 gap-x-8 gap-y-5 md:grid-cols-3">
          <DetailRow label="Phòng ban" value={data.departmentName} />
          <DetailRow label="Chức vụ" value={data.positionTitle} />
          <DetailRow label="Ngày vào làm" value={formatDate(data.hireDate)} />
        </div>
      </div>

      <EmployeeForm open={editOpen} onOpenChange={setEditOpen} defaultValues={data} />
    </div>
  )
}
