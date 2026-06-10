import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useCreateEmployee, useUpdateEmployee } from '../hooks/use-employees'
import { useDepartments } from '@/features/departments/hooks/use-departments'
import { parseValidationErrors } from '@/lib/api-error'
import type { EmployeeDetailDto } from '@/types/api'

const SELECT_CLS = 'h-7 w-full rounded-md border border-input bg-input/20 px-2 text-xs outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50'

const schema = z.object({
  employeeCode: z.string()
    .min(1, 'Vui lòng nhập mã nhân viên')
    .max(20, 'Mã nhân viên không được vượt quá 20 ký tự!'),
  firstName: z.string()
    .min(1, 'Vui lòng nhập tên')
    .max(100, 'Tên không được vượt quá 100 ký tự!'),
  lastName: z.string()
    .min(1, 'Vui lòng nhập họ')
    .max(100, 'Họ không được vượt quá 100 ký tự!'),
  email: z.string()
    .min(1, 'Vui lòng nhập email')
    .email({ message: 'Email không hợp lệ' }),
  phoneNumber: z.string().optional(),
  dateOfBirth: z.string()
    .min(1, 'Vui lòng nhập ngày sinh')
    .refine((v) => {
      const max = new Date()
      max.setFullYear(max.getFullYear() - 16)
      return new Date(v) < max
    }, 'Nhân viên phải đủ 16 tuổi'),
  gender: z.enum(['Male', 'Female', 'Other']),
  address: z.string().optional(),
  hireDate: z.string()
    .min(1, 'Vui lòng nhập ngày vào làm')
    .refine((v) => new Date(v) <= new Date(), 'Ngày vào làm không thể trong tương lai'),
  departmentId: z.string().min(1, 'Vui lòng chọn phòng ban'),
  status: z.enum(['Active', 'OnLeave', 'Resigned', 'Terminated']).optional(),
})

type FormValues = z.infer<typeof schema>

function toDateInput(dateStr?: string) {
  if (!dateStr) return ''
  return dateStr.slice(0, 10)
}

interface EmployeeFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultValues?: EmployeeDetailDto
}

export function EmployeeForm({ open, onOpenChange, defaultValues }: EmployeeFormProps) {
  const isEdit = !!defaultValues?.id
  const { data: departments = [] } = useDepartments()

  const { register, handleSubmit, reset, setError, setValue, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  // Wrap register với auto-trim khoảng trắng đầu/cuối khi rời field (on blur)
  function reg(name: keyof FormValues) {
    const { onBlur, ...rest } = register(name)
    return {
      ...rest,
      onBlur: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const trimmed = e.target.value.trim()
        if (trimmed !== e.target.value) setValue(name, trimmed as never)
        void onBlur(e as React.FocusEvent<HTMLElement>)
      },
    }
  }

  React.useEffect(() => {
    if (open) {
      reset(defaultValues
        ? {
            employeeCode: defaultValues.employeeCode,
            firstName: defaultValues.firstName,
            lastName: defaultValues.lastName,
            email: defaultValues.email,
            phoneNumber: defaultValues.phoneNumber ?? '',
            dateOfBirth: toDateInput(defaultValues.dateOfBirth),
            gender: defaultValues.gender,
            address: defaultValues.address ?? '',
            hireDate: toDateInput(defaultValues.hireDate),
            departmentId: defaultValues.departmentId,
            status: defaultValues.status,
          }
        : { employeeCode: '', firstName: '', lastName: '', email: '', phoneNumber: '', dateOfBirth: '', gender: 'Male' as const, address: '', hireDate: '', departmentId: '' }
      )
    }
  }, [open, defaultValues, reset])

  const create = useCreateEmployee(() => onOpenChange(false))
  const update = useUpdateEmployee(() => onOpenChange(false))
  const isPending = create.isPending || update.isPending

  function handleApiError(err: unknown) {
    const fieldErrors = parseValidationErrors(err)
    if (!fieldErrors) return
    for (const [field, message] of Object.entries(fieldErrors)) {
      setError(field as keyof FormValues, { message })
    }
  }

  function onSubmit(values: FormValues) {
    if (isEdit && defaultValues) {
      update.mutate(
        { id: defaultValues.id, ...values, status: values.status ?? defaultValues.status },
        { onError: handleApiError },
      )
    } else {
      create.mutate(values, { onError: handleApiError })
    }
  }

  function field(label: string, id: string, required?: boolean) {
    return (
      <Label htmlFor={id} className="text-xs font-medium">
        {label}{required && <span className="text-destructive"> *</span>}
      </Label>
    )
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-120 flex-col gap-0 p-0 sm:max-w-120">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>{isEdit ? 'Chỉnh sửa nhân viên' : 'Thêm nhân viên'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 space-y-3 overflow-auto px-6 py-4">
            {/* Mã nhân viên */}
            <div className="space-y-1">
              {field('Mã nhân viên', 'emp-code', true)}
              <Input id="emp-code" placeholder="Nhập mã nhân viên" disabled={isEdit} aria-invalid={!!errors.employeeCode} {...reg('employeeCode')} />
              {errors.employeeCode && <p className="text-xs text-destructive">{errors.employeeCode.message}</p>}
            </div>

            {/* Họ + Tên */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                {field('Họ', 'emp-lastname', true)}
                <Input id="emp-lastname" placeholder="Nhập họ" aria-invalid={!!errors.lastName} {...reg('lastName')} />
                {errors.lastName && <p className="text-xs text-destructive">{errors.lastName.message}</p>}
              </div>
              <div className="space-y-1">
                {field('Tên', 'emp-firstname', true)}
                <Input id="emp-firstname" placeholder="Nhập tên" aria-invalid={!!errors.firstName} {...reg('firstName')} />
                {errors.firstName && <p className="text-xs text-destructive">{errors.firstName.message}</p>}
              </div>
            </div>

            {/* Email + SĐT */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                {field('Email', 'emp-email', true)}
                <Input id="emp-email" type="email" placeholder="Nhập email" aria-invalid={!!errors.email} {...reg('email')} />
                {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-1">
                {field('Số điện thoại', 'emp-phone')}
                <Input id="emp-phone" placeholder="Nhập số điện thoại" {...reg('phoneNumber')} />
              </div>
            </div>

            {/* Ngày sinh + Giới tính */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                {field('Ngày sinh', 'emp-dob', true)}
                <Input id="emp-dob" type="date" aria-invalid={!!errors.dateOfBirth} {...register('dateOfBirth')} />
                {errors.dateOfBirth && <p className="text-xs text-destructive">{errors.dateOfBirth.message}</p>}
              </div>
              <div className="space-y-1">
                {field('Giới tính', 'emp-gender', true)}
                <select id="emp-gender" className={SELECT_CLS} aria-invalid={!!errors.gender} {...register('gender')}>
                  <option value="Male">Nam</option>
                  <option value="Female">Nữ</option>
                  <option value="Other">Khác</option>
                </select>
              </div>
            </div>

            {/* Ngày vào làm + Phòng ban */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                {field('Ngày vào làm', 'emp-hire', true)}
                <Input id="emp-hire" type="date" aria-invalid={!!errors.hireDate} {...register('hireDate')} />
                {errors.hireDate && <p className="text-xs text-destructive">{errors.hireDate.message}</p>}
              </div>
              <div className="space-y-1">
                {field('Phòng ban', 'emp-dept', true)}
                <select id="emp-dept" className={SELECT_CLS} aria-invalid={!!errors.departmentId} {...register('departmentId')}>
                  <option value="">Chọn phòng ban</option>
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
                {errors.departmentId && <p className="text-xs text-destructive">{errors.departmentId.message}</p>}
              </div>
            </div>

            {/* Trạng thái — chỉ hiện khi chỉnh sửa */}
            {isEdit && (
              <div className="space-y-1">
                {field('Trạng thái', 'emp-status', true)}
                <select id="emp-status" className={SELECT_CLS} {...register('status')}>
                  <option value="Active">Đang làm việc</option>
                  <option value="OnLeave">Nghỉ phép</option>
                  <option value="Resigned">Đã nghỉ việc</option>
                  <option value="Terminated">Đã chấm dứt HĐ</option>
                </select>
              </div>
            )}

            {/* Địa chỉ */}
            <div className="space-y-1">
              {field('Địa chỉ', 'emp-addr')}
              <Textarea id="emp-addr" placeholder="Nhập địa chỉ" rows={2} {...reg('address')} />
            </div>
          </div>
          <SheetFooter className="border-t px-6 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>Hủy</Button>
            <Button type="submit" disabled={isPending}>{isPending ? 'Đang lưu...' : 'Lưu'}</Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
