import { apiClient } from '@/lib/api-client'
import type { ApiResponse, DepartmentDto, CreateDepartmentRequest, UpdateDepartmentRequest } from '@/types/api'

export async function getDepartments(search?: string): Promise<DepartmentDto[]> {
  const res = await apiClient.get<ApiResponse<DepartmentDto[]>>('/departments', {
    params: search ? { search } : undefined,
  })
  return res.data.data
}

export async function getDepartmentById(id: string): Promise<DepartmentDto> {
  const res = await apiClient.get<ApiResponse<DepartmentDto>>(`/departments/${id}`)
  return res.data.data
}

export async function createDepartment(data: CreateDepartmentRequest): Promise<{ id: string }> {
  const res = await apiClient.post<ApiResponse<{ id: string }>>('/departments', data)
  return res.data.data
}

export async function updateDepartment({ id, ...data }: UpdateDepartmentRequest): Promise<void> {
  await apiClient.put(`/departments/${id}`, data)
}

export async function deleteDepartment(id: string): Promise<void> {
  await apiClient.delete(`/departments/${id}`)
}
