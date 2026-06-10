import { Input } from '@/components/ui/input'
import { useDepartments } from '@/features/departments/hooks/use-departments'
import type { EmployeeFilters } from '../api/employee-api'
import type { EmployeeStatus } from '@/types/api'

const SELECT_CLS = 'h-7 rounded-md border border-input bg-input/20 px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30'

const STATUS_OPTIONS: { value: EmployeeStatus | ''; label: string }[] = [
  { value: '', label: 'Tất cả trạng thái' },
  { value: 'Active', label: 'Đang làm' },
  { value: 'Resigned', label: 'Đã nghỉ việc' },
  { value: 'OnLeave', label: 'Nghỉ phép' },
  { value: 'Terminated', label: 'Đã nghỉ' },
]

interface EmployeeFiltersProps {
  filters: EmployeeFilters
  onChange: (filters: Partial<EmployeeFilters>) => void
}

export function EmployeeFiltersBar({ filters, onChange }: EmployeeFiltersProps) {
  const { data: departments = [] } = useDepartments()

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        placeholder="Tìm theo tên, mã, email..."
        value={filters.search ?? ''}
        onChange={(e) => onChange({ search: e.target.value || undefined, page: 1 })}
        className="w-56"
      />
      <select
        value={filters.departmentId ?? ''}
        onChange={(e) => onChange({ departmentId: e.target.value || undefined, page: 1 })}
        className={SELECT_CLS}
      >
        <option value="">Tất cả phòng ban</option>
        {departments.map((d) => (
          <option key={d.id} value={d.id}>{d.name}</option>
        ))}
      </select>
      <select
        value={filters.status ?? ''}
        onChange={(e) => onChange({ status: (e.target.value as EmployeeStatus) || undefined, page: 1 })}
        className={SELECT_CLS}
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  )
}
