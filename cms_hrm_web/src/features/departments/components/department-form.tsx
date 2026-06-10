import * as React from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { useCreateDepartment, useUpdateDepartment } from '../hooks/use-departments'
import type { DepartmentDto } from '@/types/api'

const schema = z.object({
  code: z.string()
    .min(1, 'Vui lòng nhập mã phòng ban')
    .max(20, 'Mã phòng ban không được vượt quá 20 ký tự!'),
  name: z.string()
    .min(1, 'Vui lòng nhập tên phòng ban')
    .max(100, 'Tên phòng ban không được vượt quá 100 ký tự!'),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface DepartmentFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultValues?: DepartmentDto
}

export function DepartmentForm({ open, onOpenChange, defaultValues }: DepartmentFormProps) {
  const isEdit = !!defaultValues?.id
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: defaultValues
      ? { code: defaultValues.code ?? '', name: defaultValues.name, description: defaultValues.description ?? '' }
      : { code: '', name: '', description: '' },
  })

  React.useEffect(() => {
    if (open) {
      reset(defaultValues
        ? { code: defaultValues.code ?? '', name: defaultValues.name, description: defaultValues.description ?? '' }
        : { code: '', name: '', description: '' })
    }
  }, [open, defaultValues, reset])

  const create = useCreateDepartment(() => onOpenChange(false))
  const update = useUpdateDepartment(() => onOpenChange(false))
  const isPending = create.isPending || update.isPending

  function onSubmit(values: FormValues) {
    if (isEdit && defaultValues) {
      update.mutate({ id: defaultValues.id, ...values })
    } else {
      create.mutate(values)
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex w-100 flex-col gap-0 p-0 sm:max-w-100">
        <SheetHeader className="border-b px-6 py-4">
          <SheetTitle>{isEdit ? 'Chỉnh sửa phòng ban' : 'Thêm phòng ban'}</SheetTitle>
        </SheetHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-auto px-6 py-4">
            <div className="space-y-1.5">
              <Label htmlFor="dept-code">Mã phòng ban <span className="text-destructive">*</span></Label>
              <Input id="dept-code" placeholder="VD: IT, HR, SALE" aria-invalid={!!errors.code} {...register('code')} />
              {errors.code && <p className="text-xs text-destructive">{errors.code.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dept-name">Tên phòng ban <span className="text-destructive">*</span></Label>
              <Input id="dept-name" placeholder="VD: Phòng Công nghệ" aria-invalid={!!errors.name} {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dept-desc">Mô tả</Label>
              <Textarea id="dept-desc" placeholder="Mô tả ngắn về phòng ban..." rows={3} {...register('description')} />
            </div>
          </div>
          <SheetFooter className="border-t px-6 py-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Hủy
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Đang lưu...' : 'Lưu'}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
