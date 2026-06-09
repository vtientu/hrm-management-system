# Code Standards & Conventions

## Backend (C# / .NET)

### Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Classes | PascalCase | `CreateUserCommand`, `UserRepository`, `JwtTokenService` |
| Methods | PascalCase | `GetEmployee()`, `ValidatePassword()` |
| Properties | PascalCase | `Username`, `IsActive`, `CreatedAt` |
| Private fields | _camelCase | `_dbContext`, `_tokenService` |
| Local variables | camelCase | `userId`, `departmentList` |
| Constants | UPPER_SNAKE_CASE | `MAX_RETRIES`, `DEFAULT_TIMEOUT` |
| Namespaces | PascalCase (hierarchical) | `CmsHrm.Application.Features.Auth.Commands` |

### File Structure

```
CmsHrm.{Layer}/
├── {Feature}/
│   ├── Commands/
│   │   ├── Create{Entity}Command.cs
│   │   ├── Update{Entity}Command.cs
│   │   └── Delete{Entity}Command.cs
│   ├── Queries/
│   │   ├── Get{Entity}Query.cs
│   │   └── Get{Entity}ByIdQuery.cs
│   └── {Other}/
├── Common/
│   ├── Behaviors/
│   ├── Interfaces/
│   └── Models/
└── Services/
    └── {Service}Service.cs
```

### CQRS Pattern Rules

#### Commands (Write Operations)
```csharp
// Format: public record CommandName(params) : IRequest<Result<T>>;
public record CreateEmployeeCommand(
    string EmployeeCode,
    string FirstName,
    string LastName,
    string Email,
    Guid DepartmentId
) : IRequest<Result<Guid>>;

// Always include validator
public class CreateEmployeeCommandValidator : AbstractValidator<CreateEmployeeCommand>
{
    public CreateEmployeeCommandValidator()
    {
        RuleFor(x => x.EmployeeCode).NotEmpty().MaximumLength(20);
        RuleFor(x => x.FirstName).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Email).NotEmpty().EmailAddress();
    }
}

// Handler returns Result<T>
public class CreateEmployeeCommandHandler(IAppDbContext db)
    : IRequestHandler<CreateEmployeeCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(CreateEmployeeCommand request, CancellationToken ct)
    {
        // Validation logic
        // Business logic
        // Return Result<Guid>.Success(id) or Result<Guid>.Failure(error)
    }
}
```

#### Queries (Read Operations)
```csharp
// Format: public record QueryName(params) : IRequest<Result<T>>;
public record GetEmployeeByIdQuery(Guid Id) : IRequest<Result<EmployeeDetailDto>>;

// Handler returns Result<T> or raw data
public class GetEmployeeByIdQueryHandler(IAppDbContext db)
    : IRequestHandler<GetEmployeeByIdQuery, Result<EmployeeDetailDto>>
{
    public async Task<Result<EmployeeDetailDto>> Handle(...)
    {
        // Query logic
        // Return Result<EmployeeDetailDto>.Success(data)
    }
}
```

### Entity Design Rules

1. **Immutable IDs**
   ```csharp
   public Guid Id { get; init; } = Guid.NewGuid();
   ```

2. **Audit Fields** (via BaseAuditableEntity)
   ```csharp
   public DateTime CreatedAt { get; set; }
   public string? CreatedBy { get; set; }
   public DateTime? UpdatedAt { get; set; }
   public string? UpdatedBy { get; set; }
   ```

3. **Soft Delete** (via BaseAuditableEntity)
   ```csharp
   public bool IsDeleted { get; set; }
   public DateTime? DeletedAt { get; set; }
   ```

4. **Computed Properties**
   ```csharp
   public string FullName => $"{LastName} {FirstName}".Trim();
   ```

### Validation Standards

- Use FluentValidation for all Commands/Queries
- Validator file in same folder as Command/Query
- Validators execute in MediatR pipeline (ValidationBehavior)
- Always include meaningful error messages in Vietnamese

```csharp
public class UpdateEmployeeCommandValidator : AbstractValidator<UpdateEmployeeCommand>
{
    public UpdateEmployeeCommandValidator()
    {
        RuleFor(x => x.FirstName)
            .NotEmpty().WithMessage("Tên không được để trống")
            .MaximumLength(100).WithMessage("Tên không được vượt quá 100 ký tự");
        
        RuleFor(x => x.DateOfBirth)
            .LessThan(DateTime.Today.AddYears(-16))
            .WithMessage("Nhân viên phải trên 16 tuổi");
    }
}
```

### Error Handling

```csharp
// Always check existence before operations
var employee = await db.Employees.FirstOrDefaultAsync(e => e.Id == id);
if (employee is null)
    return Result<EmployeeDetailDto>.Failure("Không tìm thấy nhân viên.");

// Check business rules
var emailExists = await db.Employees.AnyAsync(e => e.Email == email && !e.IsDeleted);
if (emailExists)
    return Result<Guid>.Failure("Email đã được sử dụng.");

// Success case
return Result<Guid>.Success(employee.Id);
```

### Dependency Injection

- Register services in layer-specific `DependencyInjection.cs`
- Use constructor injection (readonly parameters)
- Keep dependencies minimal (single responsibility)

```csharp
public class CreateEmployeeCommandHandler(IAppDbContext db, ICurrentUserService currentUser)
    : IRequestHandler<CreateEmployeeCommand, Result<Guid>>
{
    public async Task<Result<Guid>> Handle(...)
    {
        // Use injected dependencies
    }
}
```

### Async/Await Rules

- All database operations: `async` with `CancellationToken`
- Pass `CancellationToken` through call chain
- Use `await` instead of `.Result` or `.Wait()`
- Use `ValueTask` only for high-frequency methods

```csharp
public async Task<Result<Guid>> Handle(
    CreateEmployeeCommand request, 
    CancellationToken cancellationToken)
{
    await db.SaveChangesAsync(cancellationToken);
}
```

### LINQ Best Practices

- Use `.ToListAsync()` / `.FirstOrDefaultAsync()` with EF Core
- Avoid `.ToList()` in the middle of queries (forces immediate execution)
- Use `.Where()` with predicates before `.Select()`

```csharp
// Good: Filtering before projection
var items = await query
    .Where(e => !e.IsDeleted)
    .Where(e => e.Status == EmployeeStatus.Active)
    .Select(e => new EmployeeDto(...))
    .ToListAsync();

// Bad: Selecting then filtering in memory
var items = await query
    .Select(e => new EmployeeDto(...))
    .ToListAsync();
var filtered = items.Where(e => !e.IsDeleted).ToList();
```

---

## Frontend (TypeScript / React)

### Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Components | PascalCase | `UserProfile`, `EmployeeList`, `DepartmentForm` |
| Hooks | camelCase with 'use' prefix | `useEmployees()`, `useAuthCheck()` |
| Files (components) | PascalCase | `UserProfile.tsx`, `EmployeeForm.tsx` |
| Files (utilities) | kebab-case | `api-client.ts`, `query-utils.ts` |
| Variables | camelCase | `userId`, `isLoading`, `employeeList` |
| Constants | UPPER_SNAKE_CASE | `MAX_PAGE_SIZE`, `CACHE_TIME` |
| Types/Interfaces | PascalCase | `EmployeeDto`, `LoginRequest` |
| Type files | kebab-case | `api.ts`, `user.ts` |

### File Organization

```
src/
├── routes/
│   ├── __root.tsx              # Root layout
│   ├── index.tsx               # Home page
│   └── employees/
│       ├── index.tsx           # Employee list page
│       └── $id.tsx             # Employee detail page
├── components/
│   ├── ui/                     # shadcn/ui components
│   │   ├── button.tsx
│   │   └── input.tsx
│   └── shared/                 # App-level shared components
│       ├── Navbar.tsx
│       └── Sidebar.tsx
├── features/
│   ├── auth/
│   │   ├── components/
│   │   │   ├── LoginForm.tsx
│   │   │   └── ProfileCard.tsx
│   │   ├── hooks/
│   │   │   ├── use-auth.ts
│   │   │   └── use-login.ts
│   │   └── queries/
│   │       └── auth-queries.ts
│   └── employees/
│       ├── components/
│       ├── hooks/
│       ├── queries/
│       └── types.ts
├── lib/
│   ├── api-client.ts           # Axios instance
│   ├── query-client.ts         # TanStack Query config
│   └── utils.ts                # Utility functions
├── store/
│   └── auth-store.ts           # Zustand store
├── types/
│   └── api.ts                  # API DTOs from backend
└── main.tsx                    # Entry point
```

### Component Structure Rules

**Max 300 lines per component** (including imports)

```typescript
// Good: Focused component
function EmployeeList() {
  const { data, isLoading } = useEmployees()
  
  if (isLoading) return <Spinner />
  
  return (
    <div className="space-y-4">
      {data?.items.map(emp => (
        <EmployeeCard key={emp.id} employee={emp} />
      ))}
    </div>
  )
}

// Bad: Too much logic, should split
function ComplexEmployeeManager() {
  // 400 lines of logic, forms, filtering, etc.
}
```

**Extract logic to custom hooks:**

```typescript
// hooks/use-employees.ts
export function useEmployees(page = 1) {
  return useQuery({
    queryKey: ['employees', page],
    queryFn: async () => {
      const { data } = await apiClient.get(`/employees?page=${page}`)
      return data
    }
  })
}

// components/EmployeeList.tsx
function EmployeeList() {
  const { data } = useEmployees()
  return <div>...</div>
}
```

### React Hook Form + Zod Pattern

```typescript
// types/employee.ts
import { z } from 'zod'

export const CreateEmployeeSchema = z.object({
  employeeCode: z.string().min(1, 'Mã nhân viên là bắt buộc').max(20),
  firstName: z.string().min(1, 'Tên là bắt buộc').max(100),
  email: z.string().email('Email không hợp lệ'),
  dateOfBirth: z.coerce.date().refine(
    (date) => new Date().getFullYear() - date.getFullYear() >= 16,
    'Nhân viên phải trên 16 tuổi'
  ),
  departmentId: z.string().uuid('Phòng ban không hợp lệ'),
})

export type CreateEmployeeInput = z.infer<typeof CreateEmployeeSchema>

// components/CreateEmployeeForm.tsx
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

export function CreateEmployeeForm() {
  const form = useForm<CreateEmployeeInput>({
    resolver: zodResolver(CreateEmployeeSchema),
    defaultValues: {
      employeeCode: '',
      firstName: '',
    }
  })

  const onSubmit = async (data: CreateEmployeeInput) => {
    try {
      const response = await apiClient.post('/employees', data)
      // Handle success
    } catch (error) {
      // Handle error
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)}>
      <input {...form.register('employeeCode')} />
      {form.formState.errors.employeeCode && (
        <span>{form.formState.errors.employeeCode.message}</span>
      )}
      {/* ... other fields */}
      <button type="submit">Tạo</button>
    </form>
  )
}
```

### TypeScript Strict Mode Rules

```typescript
// Good: Explicit types
function getUserById(id: string): Promise<User | null> {
  // ...
}

const users: User[] = []
const count: number = 0
const isActive: boolean = true

// Bad: Implicit any
function getUserById(id) { }
const users = []
const result: any = {}

// Good: Type guards
if (error instanceof Error) {
  console.log(error.message)
}

// Bad: Type assertion (avoid)
const result = data as unknown as User
```

### TanStack Query Usage

```typescript
// Define query key factory
const employeeKeys = {
  all: ['employees'] as const,
  lists: () => [...employeeKeys.all, 'list'] as const,
  list: (filters: EmployeeFilters) => 
    [...employeeKeys.lists(), filters] as const,
  details: () => [...employeeKeys.all, 'detail'] as const,
  detail: (id: string) => [...employeeKeys.details(), id] as const,
}

// Use in query
export function useEmployeeList(filters: EmployeeFilters) {
  return useQuery({
    queryKey: employeeKeys.list(filters),
    queryFn: async () => {
      const { data } = await apiClient.get('/employees', { params: filters })
      return data
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  })
}

// Invalidate on mutation
export function useCreateEmployee() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (data: CreateEmployeeInput) => {
      return apiClient.post('/employees', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() })
    }
  })
}
```

### CSS/Tailwind Rules

- Use Tailwind utility classes
- Avoid inline styles
- Use `cn()` utility to merge classes
- Use CSS modules for complex component-specific styles

```typescript
// Good: Utility classes
<div className="flex items-center justify-between gap-4 px-4 py-2">

// Good: Conditional classes with cn()
<button className={cn(
  "px-4 py-2 rounded-md transition",
  isLoading && "opacity-50 cursor-not-allowed"
)}>

// Bad: Inline styles
<div style={{ display: 'flex', gap: '16px' }}>

// Bad: Mixed class/style
<div className="p-4" style={{ color: 'red' }}>
```

### Import Order

```typescript
// 1. React & external libraries
import React from 'react'
import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import axios from 'axios'

// 2. Internal imports (absolute)
import { Button } from '@/components/ui/button'
import { useEmployees } from '@/hooks/use-employees'
import { apiClient } from '@/lib/api-client'

// 3. Types
import type { EmployeeDto } from '@/types/api'

// 4. Styles
import './ComponentName.css'
```

---

## Git & Commits

### Branch Naming

```
feature/{feature-name}         # New feature
fix/{bug-name}                 # Bug fix
refactor/{component-name}      # Code refactoring
docs/{page-name}               # Documentation
chore/{task-name}              # Dependency updates, configs
```

### Commit Message Format

Use conventional commits:

```
feat: Add employee creation form
fix: Handle token refresh on 401 response
docs: Update API documentation
refactor: Extract employee form validation
test: Add tests for auth store
chore: Update dependencies
```

**Format:**
```
<type>(<scope>): <subject>

<body>

<footer>
```

- `<type>`: feat, fix, docs, refactor, test, chore, ci
- `<scope>`: (optional) area of change (auth, employees, ui)
- `<subject>`: Imperative, present tense ("Add", not "Added")
- `<body>`: More detailed explanation (optional)

### Pre-commit Hooks

Husky + lint-staged automatically:
1. Run ESLint on changed `.ts` and `.tsx` files
2. Abort commit if linting fails

```bash
# To bypass (emergency only, avoid):
git commit --no-verify
```

---

## Best Practices (Backend & Frontend)

### YAGNI (You Aren't Gonna Need It)
- Don't add features not in current scope
- Don't create generic abstractions prematurely
- Focus on simplicity over flexibility

### KISS (Keep It Simple, Stupid)
- Prefer straightforward solutions
- Minimize complexity and side effects
- Make code readable at first glance

### DRY (Don't Repeat Yourself)
- Extract reusable logic into utility functions/services
- Avoid copy-paste code
- Maintain single source of truth

### File Size Limits
- C# source files: Keep under 300 lines
- React components: Keep under 300 lines
- Split into modules when exceeded

### Testing Mindset
- Write testable code (dependency injection, pure functions)
- Avoid deep nesting and complex conditionals
- Extract logic into pure functions

---

**Last Updated**: June 9, 2026
