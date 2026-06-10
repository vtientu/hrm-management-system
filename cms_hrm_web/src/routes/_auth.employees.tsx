import { createFileRoute } from '@tanstack/react-router'
import { EmployeesPage } from '@/features/employees/pages/employees-page'

export const Route = createFileRoute('/_auth/employees')({
  component: EmployeesPage,
})
