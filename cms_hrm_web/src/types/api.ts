// Shared API types mirroring BE contracts

export interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export interface ApiError {
  error?: string
  errors?: string[]
}

// Auth
export interface LoginRequest {
  usernameOrEmail: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  username: string
  role: string
}

// Employee
export type EmployeeStatus = 'Active' | 'Inactive' | 'OnLeave' | 'Terminated'
export type Gender = 'Male' | 'Female' | 'Other'

export interface EmployeeDto {
  id: string
  employeeCode: string
  fullName: string
  email: string
  phoneNumber?: string
  departmentName: string
  positionTitle?: string
  status: EmployeeStatus
  hireDate: string
}

// Department
export interface DepartmentDto {
  id: string
  name: string
  code: string
  managerName?: string
  employeeCount: number
}
