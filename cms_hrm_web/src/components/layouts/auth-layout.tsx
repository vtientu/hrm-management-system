import * as React from 'react'
import { Outlet } from '@tanstack/react-router'
import { AppSidebar, MobileSidebar } from '@/components/shared/app-sidebar'
import { AppHeader } from '@/components/shared/app-header'

const SIDEBAR_KEY = 'sidebar-collapsed'

export function AuthLayout() {
  const [collapsed, setCollapsed] = React.useState(() => {
    return localStorage.getItem(SIDEBAR_KEY) === 'true'
  })
  const [mobileOpen, setMobileOpen] = React.useState(false)

  function handleToggle() {
    setCollapsed((prev) => {
      const next = !prev
      localStorage.setItem(SIDEBAR_KEY, String(next))
      return next
    })
  }

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AppSidebar collapsed={collapsed} onToggle={handleToggle} />
      <MobileSidebar open={mobileOpen} onOpenChange={setMobileOpen} />
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AppHeader onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
