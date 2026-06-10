import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PaginationProps {
  page: number
  totalPages: number
  total: number
  itemLabel?: string
  onPageChange: (page: number) => void
}

export function Pagination({ page, totalPages, total, itemLabel = 'mục', onPageChange }: PaginationProps) {
  return (
    <div className="flex items-center justify-between text-xs text-muted-foreground">
      <span>Tổng {total} {itemLabel}</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon-sm" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          <ChevronLeft className="size-3.5" />
        </Button>
        <span className="px-2">Trang {page} / {totalPages}</span>
        <Button variant="outline" size="icon-sm" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
          <ChevronRight className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
