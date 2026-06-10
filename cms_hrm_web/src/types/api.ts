// Shared API types mirroring BE contracts

export interface ApiResponse<T> {
  data: T
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface ApiPagedResponse<T> {
  data: T[]
  pagination: Pagination
}

export interface ApiError {
  error?: string
  errors?: string[]
}

// Response body cho HTTP 400 Validation Failed từ FluentValidation
export interface ValidationErrorResponse {
  title: string
  status: number
  errors: Record<string, string[]>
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
export type EmployeeStatus = 'Active' | 'OnLeave' | 'Resigned' | 'Terminated'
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

export interface EmployeeDetailDto {
  id: string
  employeeCode: string
  firstName: string
  lastName: string
  fullName: string
  email: string
  phoneNumber?: string
  dateOfBirth: string
  gender: Gender
  address?: string
  avatar?: string
  hireDate: string
  status: EmployeeStatus
  departmentId: string
  departmentName: string
  positionId?: string
  positionTitle?: string
}

export interface CreateEmployeeRequest {
  employeeCode: string
  firstName: string
  lastName: string
  email: string
  phoneNumber?: string
  dateOfBirth: string
  gender: Gender
  address?: string
  hireDate: string
  departmentId: string
  positionId?: string
}

export interface UpdateEmployeeRequest extends CreateEmployeeRequest {
  id: string
  status: EmployeeStatus
}

// Department
export interface DepartmentDto {
  id: string
  name: string
  code: string
  description?: string
  employeeCount: number
}

export interface CreateDepartmentRequest {
  code: string
  name: string
  description?: string
}

export interface UpdateDepartmentRequest extends CreateDepartmentRequest {
  id: string
}
