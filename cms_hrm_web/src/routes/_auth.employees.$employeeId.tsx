import { createFileRoute } from '@tanstack/react-router'
import { EmployeeDetailPage } from '@/features/employees/pages/employee-detail-page'

export const Route = createFileRoute('/_auth/employees/$employeeId')({
  component: EmployeeDetailPage,
})
