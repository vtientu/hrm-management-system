import { EmployeeTable } from '@/features/employees/components/employee-table'

export function EmployeesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Nhân viên</h1>
      <EmployeeTable />
    </div>
  )
}
