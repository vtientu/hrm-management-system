import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { AxiosError } from 'axios'
import * as api from '../api/employee-api'
import type { EmployeeFilters } from '../api/employee-api'
import type { CreateEmployeeRequest, UpdateEmployeeRequest, ValidationErrorResponse } from '@/types/api'

export const employeeKeys = {
  all: ['employees'] as const,
  list: (filters: EmployeeFilters) => ['employees', 'list', filters] as const,
  detail: (id: string) => ['employees', 'detail', id] as const,
}

export function useEmployees(filters: EmployeeFilters) {
  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: () => api.getEmployees(filters),
    placeholderData: (prev) => prev,
  })
}

export function useEmployee(id: string) {
  return useQuery({
    queryKey: employeeKeys.detail(id),
    queryFn: () => api.getEmployeeById(id),
    enabled: !!id,
  })
}

export function useCreateEmployee(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateEmployeeRequest) => api.createEmployee(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.all })
      toast.success('Tạo nhân viên thành công')
      onSuccess?.()
    },
    onError: (err: unknown) => {
      const status = (err as AxiosError<ValidationErrorResponse>)?.response?.status
      toast.error(status === 400 ? 'Dữ liệu không hợp lệ, vui lòng kiểm tra lại' : 'Tạo nhân viên thất bại')
    },
  })
}

export function useUpdateEmployee(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateEmployeeRequest) => api.updateEmployee(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.all })
      toast.success('Cập nhật nhân viên thành công')
      onSuccess?.()
    },
    onError: (err: unknown) => {
      const status = (err as AxiosError<ValidationErrorResponse>)?.response?.status
      toast.error(status === 400 ? 'Dữ liệu không hợp lệ, vui lòng kiểm tra lại' : 'Cập nhật nhân viên thất bại')
    },
  })
}

export function useDeleteEmployee() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteEmployee,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: employeeKeys.all })
      toast.success('Xóa nhân viên thành công')
    },
    onError: () => toast.error('Xóa nhân viên thất bại'),
  })
}
