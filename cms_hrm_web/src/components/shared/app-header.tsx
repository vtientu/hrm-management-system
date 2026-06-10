import { useRouterState } from '@tanstack/react-router'
import { SidebarToggle } from '@/components/shared/app-sidebar'
import { Separator } from '@/components/ui/separator'

const ROUTE_LABELS: Record<string, string> = {
  employees: 'Nhân viên',
  departments: 'Phòng ban',
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function segmentLabel(seg: string): string {
  if (UUID_RE.test(seg)) return 'Chi tiết'
  return ROUTE_LABELS[seg] ?? seg
}

function useBreadcrumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname })
  const segments = pathname.split('/').filter(Boolean)

  return segments.map((seg, i) => ({
    label: segmentLabel(seg),
    isLast: i === segments.length - 1,
  }))
}

interface AppHeaderProps {
  onMenuClick: () => void
}

export function AppHeader({ onMenuClick }: AppHeaderProps) {
  const breadcrumbs = useBreadcrumbs()

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarToggle onClick={onMenuClick} />
      {breadcrumbs.length > 0 && (
        <>
          <Separator orientation="vertical" className="mr-1 h-4 md:hidden" />
          <nav className="flex items-center gap-1 text-sm" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, i) => (
              <span key={i} className="flex items-center gap-1">
                {i > 0 && <span className="text-muted-foreground">/</span>}
                <span className={crumb.isLast ? 'font-medium text-foreground' : 'text-muted-foreground'}>
                  {crumb.label}
                </span>
              </span>
            ))}
          </nav>
        </>
      )}
    </header>
  )
}
