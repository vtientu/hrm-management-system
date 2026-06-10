import { DepartmentTable } from '@/features/departments/components/department-table'

export function DepartmentsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Phòng ban</h1>
      <DepartmentTable />
    </div>
  )
}
