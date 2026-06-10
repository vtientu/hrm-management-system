import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import * as api from '../api/department-api'
import type { CreateDepartmentRequest, UpdateDepartmentRequest } from '@/types/api'

export const departmentKeys = {
  all: ['departments'] as const,
  list: (search?: string) => ['departments', { search }] as const,
  detail: (id: string) => ['departments', id] as const,
}

export function useDepartments(search?: string) {
  return useQuery({
    queryKey: departmentKeys.list(search),
    queryFn: () => api.getDepartments(search),
  })
}

export function useDepartment(id: string) {
  return useQuery({
    queryKey: departmentKeys.detail(id),
    queryFn: () => api.getDepartmentById(id),
    enabled: !!id,
  })
}

export function useCreateDepartment(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: CreateDepartmentRequest) => api.createDepartment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: departmentKeys.all })
      toast.success('Tạo phòng ban thành công')
      onSuccess?.()
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Tạo phòng ban thất bại'
      toast.error(msg)
    },
  })
}

export function useUpdateDepartment(onSuccess?: () => void) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (data: UpdateDepartmentRequest) => api.updateDepartment(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: departmentKeys.all })
      toast.success('Cập nhật phòng ban thành công')
      onSuccess?.()
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Cập nhật phòng ban thất bại'
      toast.error(msg)
    },
  })
}

export function useDeleteDepartment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: api.deleteDepartment,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: departmentKeys.all })
      toast.success('Xóa phòng ban thành công')
    },
    onError: (err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Không thể xóa phòng ban này'
      toast.error(msg)
    },
  })
}
