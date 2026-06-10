import { createFileRoute } from '@tanstack/react-router'
import { DepartmentsPage } from '@/features/departments/pages/departments-page'

export const Route = createFileRoute('/_auth/departments')({
  component: DepartmentsPage,
})
