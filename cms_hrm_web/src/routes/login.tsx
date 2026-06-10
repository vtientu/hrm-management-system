import { createFileRoute, redirect } from '@tanstack/react-router'
import { z } from 'zod'
import { useAuthStore } from '@/store/auth-store'
import { LoginPage } from '@/features/auth/pages/login-page'

const searchSchema = z.object({
  redirectTo: z.string().optional(),
})

export const Route = createFileRoute('/login')({
  validateSearch: searchSchema,
  beforeLoad: () => {
    if (useAuthStore.getState().isAuthenticated()) {
      throw redirect({ to: '/employees' })
    }
  },
  component: LoginPage,
})
