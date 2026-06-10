import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/store/auth-store'
import { AuthLayout } from '@/components/layouts/auth-layout'

export const Route = createFileRoute('/_auth')({
  beforeLoad: ({ location }) => {
    if (!useAuthStore.getState().isAuthenticated()) {
      throw redirect({ to: '/login', search: { redirectTo: location.href } })
    }
  },
  component: AuthLayout,
})
