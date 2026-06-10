import { getRouteApi } from '@tanstack/react-router'
import { LoginForm } from '@/features/auth/components/login-form'
import { useLogin } from '@/features/auth/hooks/use-login'

const routeApi = getRouteApi('/login')

export function LoginPage() {
  const { redirectTo } = routeApi.useSearch()
  const { mutate, isPending } = useLogin(redirectTo)

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <LoginForm onSubmit={mutate} loading={isPending} />
    </div>
  )
}
