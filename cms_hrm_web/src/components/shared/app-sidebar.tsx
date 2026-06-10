import * as React from "react";
import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  Users,
  Building2,
  ChevronLeft,
  ChevronRight,
  Menu,
  LogOut,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { useAuthStore } from "@/store/auth-store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/employees" as const, label: "Nhân viên", icon: Users },
  { to: "/departments" as const, label: "Phòng ban", icon: Building2 },
];

function getInitials(name: string) {
  return name.slice(0, 2).toUpperCase();
}

interface SidebarNavProps {
  collapsed: boolean;
  onClose?: () => void;
}

function SidebarNav({ collapsed, onClose }: SidebarNavProps) {
  const location = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const { user, clearAuth } = useAuthStore();

  function handleLogout() {
    clearAuth();
    navigate({ to: "/login" });
    onClose?.();
  }

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div
        className={cn(
          "flex h-14 items-center border-b px-4",
          collapsed ? "justify-center" : "gap-2",
        )}
      >
        {!collapsed && (
          <span className="font-semibold text-sm">HRM System</span>
        )}
        {collapsed && <Users className="size-5 text-primary" />}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 p-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
          const active = location.startsWith(to);
          const item = (
            <Link
              to={to}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                collapsed ? "justify-center px-2" : "",
                active
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed && <span>{label}</span>}
            </Link>
          );

          if (collapsed) {
            return (
              <Tooltip key={to}>
                <TooltipTrigger render={<span />}>{item}</TooltipTrigger>
                <TooltipContent side="right">{label}</TooltipContent>
              </Tooltip>
            );
          }

          return <React.Fragment key={to}>{item}</React.Fragment>;
        })}
      </nav>

      {/* User footer */}
      <div
        className={cn("border-t p-3", collapsed ? "flex justify-center" : "")}
      >
        {collapsed ? (
          <Tooltip>
            <TooltipTrigger render={<span />}>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                className="size-8"
                title="Đăng xuất"
              >
                <LogOut className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              Đăng xuất ({user?.username})
            </TooltipContent>
          </Tooltip>
        ) : (
          <div className="flex items-center gap-2">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-semibold">
              {getInitials(user?.username ?? "U")}
            </div>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">{user?.username}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user?.role}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleLogout}
              className="size-7 shrink-0"
              title="Đăng xuất"
            >
              <LogOut className="size-3.5" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// Desktop sidebar
interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

export function AppSidebar({ collapsed, onToggle }: AppSidebarProps) {
  return (
    <aside
      className={cn(
        "relative hidden md:flex flex-col border-r bg-card transition-all duration-200 shrink-0",
        collapsed ? "w-16" : "w-60",
      )}
    >
      <SidebarNav collapsed={collapsed} />
      <button
        onClick={onToggle}
        className="absolute -right-3 top-16 flex size-6 items-center justify-center rounded-full border bg-card shadow-sm hover:bg-muted transition-colors z-10"
        title={collapsed ? "Mở rộng" : "Thu gọn"}
      >
        {collapsed ? (
          <ChevronRight className="size-3" />
        ) : (
          <ChevronLeft className="size-3" />
        )}
      </button>
    </aside>
  );
}

// Mobile sidebar via Sheet
interface MobileSidebarProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MobileSidebar({ open, onOpenChange }: MobileSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-60 p-0">
        <SidebarNav collapsed={false} onClose={() => onOpenChange(false)} />
      </SheetContent>
    </Sheet>
  );
}

// Hamburger button for mobile header
export function SidebarToggle({ onClick }: { onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon" onClick={onClick} className="md:hidden">
      <Menu className="size-4" />
    </Button>
  );
}
