import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { toast } from 'sonner'
import { login } from '../api/auth-api'
import { useAuthStore } from '@/store/auth-store'

export function useLogin(redirectTo?: string) {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  return useMutation({
    mutationFn: login,
    onSuccess: (data) => {
      setAuth({ username: data.username, role: data.role }, data.accessToken, data.refreshToken)
      navigate({ to: redirectTo ?? '/employees' })
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Đăng nhập thất bại'
      toast.error(msg)
    },
  })
}
