import { apiClient } from '@/lib/api-client'
import type {
  ApiResponse, ApiPagedResponse,
  EmployeeDto, EmployeeDetailDto,
  CreateEmployeeRequest, UpdateEmployeeRequest,
} from '@/types/api'

export interface EmployeeFilters {
  page?: number
  pageSize?: number
  search?: string
  departmentId?: string
  status?: string
}

export async function getEmployees(filters: EmployeeFilters): Promise<ApiPagedResponse<EmployeeDto>> {
  const params: Record<string, string | number | undefined> = {
    page: filters.page ?? 1,
    pageSize: filters.pageSize ?? 20,
  }
  if (filters.search) params.search = filters.search
  if (filters.departmentId) params.departmentId = filters.departmentId
  if (filters.status) params.status = filters.status

  const res = await apiClient.get<ApiPagedResponse<EmployeeDto>>('/employees', { params })
  return res.data
}

export async function getEmployeeById(id: string): Promise<EmployeeDetailDto> {
  const res = await apiClient.get<ApiResponse<EmployeeDetailDto>>(`/employees/${id}`)
  return res.data.data
}

// date-only string "YYYY-MM-DD" → UTC ISO "YYYY-MM-DDT00:00:00.000Z"
function toUtcIso(date: string) {
  return `${date}T00:00:00.000Z`
}

function serializeDates(data: CreateEmployeeRequest | Omit<UpdateEmployeeRequest, 'id'>) {
  return {
    ...data,
    dateOfBirth: toUtcIso(data.dateOfBirth),
    hireDate: toUtcIso(data.hireDate),
  }
}

export async function createEmployee(data: CreateEmployeeRequest): Promise<{ id: string }> {
  const res = await apiClient.post<ApiResponse<{ id: string }>>('/employees', serializeDates(data))
  return res.data.data
}

export async function updateEmployee({ id, ...data }: UpdateEmployeeRequest): Promise<void> {
  await apiClient.put(`/employees/${id}`, serializeDates(data))
}

export async function deleteEmployee(id: string): Promise<void> {
  await apiClient.delete(`/employees/${id}`)
}
