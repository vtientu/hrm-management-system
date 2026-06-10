import type { AxiosError } from 'axios'
import type { ValidationErrorResponse } from '@/types/api'

// Chuyển PascalCase (server) sang camelCase (form field)
function toCamelCase(str: string): string {
  return str.charAt(0).toLowerCase() + str.slice(1)
}

/**
 * Parse lỗi 400 từ API và trả về map field → message đầu tiên.
 * Trả về null nếu không phải lỗi validation.
 */
export function parseValidationErrors(err: unknown): Record<string, string> | null {
  const axiosErr = err as AxiosError<ValidationErrorResponse>
  const data = axiosErr?.response?.data
  if (!data?.errors) return null

  const result: Record<string, string> = {}
  for (const [field, messages] of Object.entries(data.errors)) {
    if (messages.length > 0) result[toCamelCase(field)] = messages[0]
  }
  return Object.keys(result).length > 0 ? result : null
}
