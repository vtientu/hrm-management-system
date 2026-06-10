import type { EmployeeStatus } from '@/types/api'
import { cn } from '@/lib/utils'

const statusConfig: Record<EmployeeStatus, { label: string; className: string }> = {
  Active:     { label: 'Đang làm', className: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
  OnLeave:    { label: 'Nghỉ phép', className: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
  Resigned:   { label: 'Đã nghỉ việc', className: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400' },
  Terminated: { label: 'Đã thôi việc', className: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
}

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  const { label, className } = statusConfig[status]
  return (
    <span className={cn('inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium', className)}>
      {label}
    </span>
  )
}
