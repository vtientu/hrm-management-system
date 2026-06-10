import { apiClient } from '@/lib/api-client'
import type { ApiResponse, LoginRequest, LoginResponse } from '@/types/api'

export async function login(data: LoginRequest): Promise<LoginResponse> {
  const res = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', data)
  return res.data.data
}
