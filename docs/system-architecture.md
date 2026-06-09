# System Architecture

## Kiến trúc tổng quát

```
┌────────────────────────────────────────────────────────────────┐
│                     Client Browser                            │
│                   (React 19 SPA)                              │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  TanStack Router (File-based routing)                    │ │
│  │  - Pages, Layouts                                        │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │ TanStack Query (Server state)                      │ │ │
│  │  │ - Cache, Stale time: 5min, Smart retry            │ │ │
│  │  │ - Auto refetch on window focus                     │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │ Zustand Store (Auth state - persisted)            │ │ │
│  │  │ - User, accessToken, refreshToken                 │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  │  ┌────────────────────────────────────────────────────┐ │ │
│  │  │ Axios HTTP Client + Interceptors                  │ │ │
│  │  │ - Auto attach JWT token                           │ │ │
│  │  │ - Auto refresh token on 401                       │ │ │
│  │  │ - Queue pending requests                          │ │ │
│  │  └────────────────────────────────────────────────────┘ │ │
│  └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
                             ↓ HTTP/REST
┌────────────────────────────────────────────────────────────────┐
│                    ASP.NET Core API                            │
│                  (Port 5161/7183)                              │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Controllers (AuthController, EmployeesController, etc)  │ │
│  │ - Handle HTTP requests, route to mediator               │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ MediatR Mediator (CQRS Handler)                         │ │
│  │ - Route Commands/Queries to handlers                    │ │
│  │ - Execute pipeline behaviors                            │ │
│  │   └─ ValidationBehavior (FluentValidation)             │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Application Layer (Commands, Queries)                  │ │
│  │ - Business logic, Validation rules                      │ │
│  │ - Handlers (CreateUserCommandHandler, etc)             │ │
│  │ - DTOs (PagedResult<T>, Result<T>)                     │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Domain Layer (Entities, Enums)                         │ │
│  │ - User, Employee, Department, Position, RefreshToken   │ │
│  │ - Business rules                                        │ │
│  └──────────────────────────────────────────────────────────┘ │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │ Infrastructure Layer (EF Core, Services)               │ │
│  │ - AppDbContext (EF Core DbContext)                     │ │
│  │ - JwtTokenService, PasswordHasherService               │ │
│  │ - AuditInterceptor                                      │ │
│  │ - Entity Configurations                                 │ │
│  └──────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┘
                             ↓ Npgsql
┌────────────────────────────────────────────────────────────────┐
│                     PostgreSQL Database                        │
│  - users, refresh_tokens, employees, departments, positions   │
│  - Audit fields (CreatedAt, UpdatedAt, CreatedBy, UpdatedBy)  │
│  - Soft delete (IsDeleted)                                    │
└────────────────────────────────────────────────────────────────┘
```

## Luồng xác thực chi tiết

```
User Input (Username/Email + Password)
    ↓
POST /api/auth/login
    ↓
AuthController.Login()
    ↓
MediatR.Send(LoginCommand)
    ↓
ValidationBehavior (validate input)
    ↓
LoginCommandHandler
  ├─ Query user from DB (by username/email + active)
  ├─ Hash password verification
  ├─ Generate JWT access token (60 min)
  ├─ Generate refresh token (random 64 bytes)
  ├─ Save refresh token to DB (7 days expiry)
  └─ Update LastLoginAt timestamp
    ↓
Return LoginResponse {
  accessToken: "eyJ0eXAi...",
  refreshToken: "HU5ZWpQ2...",
  username: "john.doe",
  role: "HrManager"
}
    ↓
Frontend: Zustand store saves to localStorage
    ↓
Subsequent Requests:
  ├─ Axios interceptor adds: Authorization: Bearer {accessToken}
  └─ If 401 response:
      └─ POST /api/auth/refresh
         └─ RefreshTokenCommandHandler
            ├─ Validate refresh token (not revoked, not expired)
            ├─ Mark old refresh token as revoked
            ├─ Generate new access token
            ├─ Generate new refresh token
            └─ Return new tokens
      └─ Retry original request with new token
```

## Luồng dữ liệu Employee Management

```
User Action (List Employees)
    ↓
TanStack Query (useQuery)
    ↓
GET /api/employees?page=1&pageSize=20&search=&departmentId=&status=
    ↓
EmployeesController.GetAll()
    ↓
MediatR.Send(GetEmployeesQuery)
    ↓
GetEmployeesQueryHandler
  ├─ Build LINQ query from filters
  ├─ Count total records
  ├─ Skip/Take for pagination
  ├─ Project to EmployeeDto
  └─ Return PagedResult<EmployeeDto>
    ↓
{
  items: [
    {
      id: "...",
      employeeCode: "EMP001",
      fullName: "Nguyễn Văn A",
      email: "a@example.com",
      departmentName: "IT",
      status: "Active",
      ...
    }
  ],
  totalCount: 45,
  page: 1,
  pageSize: 20,
  totalPages: 3,
  hasNextPage: true
}
    ↓
TanStack Query caches (stale time: 5 min)
    ↓
Frontend renders Employee list UI
```

## Soft Delete Pattern

```
User Action: Delete Employee
    ↓
DELETE /api/employees/{id}
    ↓
EmployeesController.Delete()
    ↓
MediatR.Send(DeleteEmployeeCommand)
    ↓
DeleteEmployeeCommandHandler
  ├─ Find employee (IsDeleted = false)
  ├─ Set IsDeleted = true
  ├─ Set DeletedAt = DateTime.UtcNow
  └─ SaveChanges()
    ↓
Database Record:
  id: "...",
  employeeCode: "EMP001",
  firstName: "Nguyễn",
  lastName: "Văn A",
  ...
  isDeleted: true,        ← Marked as deleted
  deletedAt: "2026-06-09T10:30:00Z"

Next Query (GetEmployees):
  └─ DbContext.Employees.Where(e => !e.IsDeleted)
     └─ EF Core query filter automatically excludes soft-deleted
```

## Audit Trail

```
Create Employee (2026-06-09 10:00:00, user: john.doe)
    ↓
EmployeeConfiguration interceptor:
  createdAt: "2026-06-09T10:00:00Z"
  createdBy: "john.doe"
  updatedAt: "2026-06-09T10:00:00Z"
  updatedBy: "john.doe"

Update Employee (2026-06-09 15:30:00, user: admin)
    ↓
AuditInterceptor catches change:
  createdAt: "2026-06-09T10:00:00Z"  ← Unchanged
  createdBy: "john.doe"               ← Unchanged
  updatedAt: "2026-06-09T15:30:00Z"  ← Updated
  updatedBy: "admin"                  ← Updated
```

## Validation Pipeline

```
POST /api/employees (Create)
    ↓
[FromBody] CreateEmployeeCommand
{
  employeeCode: "EMP001",
  firstName: "Nguyễn",
  ...
}
    ↓
GlobalExceptionMiddleware catches ValidationException
    ↓
ValidationBehavior (MediatR):
  ├─ Find CreateEmployeeCommandValidator
  ├─ Run: RuleFor(x => x.EmployeeCode).NotEmpty().MaxLength(20)
  ├─ Run: RuleFor(x => x.DateOfBirth).LessThan(DateTime.Today.AddYears(-16))
  └─ If failures → throw ValidationException
    ↓
GlobalExceptionMiddleware catches:
  400 Bad Request:
  {
    errors: [
      "EmployeeCode must not be empty",
      "DateOfBirth must be at least 16 years old"
    ]
  }
```

## Role-Based Authorization

```
[Authorize(Roles = "Admin,HrManager")]
public async Task<IActionResult> Create(...)

JWT Token Claims:
{
  sub: "user-id",
  name: "john.doe",
  role: "HrManager",   ← Role claim
  ...
}

Middleware Check:
  ├─ Validate JWT signature
  ├─ Check expiry
  ├─ Extract "role" claim
  └─ Compare with [Authorize(Roles = "...")] attribute
     └─ If not in list → 403 Forbidden
```

## Database Schema (Key Tables)

```
users
├─ id (UUID, PK)
├─ username (string, unique)
├─ email (string, unique)
├─ passwordHash (string)
├─ role (int: 1=Admin, 2=HrManager, 3=Employee)
├─ isActive (bool)
├─ lastLoginAt (datetime)
├─ createdAt, createdBy
├─ updatedAt, updatedBy
├─ isDeleted
└─ deletedAt

refresh_tokens
├─ id (UUID, PK)
├─ token (string)
├─ userId (UUID, FK)
├─ expiresAt (datetime)
├─ isRevoked (bool)
├─ createdAt
├─ createdByIp (string)

employees
├─ id (UUID, PK)
├─ employeeCode (string, unique)
├─ firstName, lastName (string)
├─ fullName (computed: "{lastName} {firstName}")
├─ email (string, unique)
├─ phoneNumber (string)
├─ dateOfBirth (datetime)
├─ gender (int)
├─ address (string)
├─ avatar (string)
├─ hireDate (datetime)
├─ status (int: 1=Active, 2=OnLeave, 3=Resigned, 4=Terminated)
├─ departmentId (UUID, FK)
├─ positionId (UUID, FK, nullable)
├─ createdAt, createdBy
├─ updatedAt, updatedBy
├─ isDeleted
└─ deletedAt

departments
├─ id (UUID, PK)
├─ name (string, unique)
├─ code (string, nullable)
├─ description (string)
├─ createdAt, createdBy
├─ updatedAt, updatedBy
├─ isDeleted
└─ deletedAt

positions
├─ id (UUID, PK)
├─ title (string)
├─ description (string)
├─ baseSalary (decimal, nullable)
├─ departmentId (UUID, FK)
├─ createdAt, createdBy
├─ updatedAt, updatedBy
├─ isDeleted
└─ deletedAt
```

## API Response Patterns

### Standard Success Response
```json
{
  "succeeded": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "IT Department"
  }
}
```

### Standard Error Response
```json
{
  "succeeded": false,
  "error": "Department with ID not found"
}
```

### Validation Error Response
```json
{
  "errors": [
    "Name must not be empty",
    "Name must not exceed 200 characters"
  ]
}
```

### Paged Response
```json
{
  "items": [...],
  "totalCount": 45,
  "page": 1,
  "pageSize": 20,
  "totalPages": 3,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

## Frontend State Management

### TanStack Query (Server State)
- Caches API responses (stale time: 5 minutes)
- Auto-retry on network errors (max 2 times)
- Skip 4xx errors (validation, not found)
- Auto-refetch on window focus
- Invalidate cache on mutations (post, put, delete)

### Zustand (Auth State)
- Persisted to localStorage (`hrm-auth`)
- Auto-hydrates on app load
- Survives page refresh
- Contains: user, accessToken, refreshToken

### React Local State
- Form inputs, modals, UI toggles
- Transient UI state

## Dependency Injection (Backend)

### Application Layer
```csharp
services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(...))
services.AddValidatorsFromAssembly(...)
services.AddTransient(typeof(IPipelineBehavior<,>), typeof(ValidationBehavior<,>))
```

### Infrastructure Layer
```csharp
services.AddScoped<AuditInterceptor>()
services.AddDbContext<AppDbContext>(options => options.UseNpgsql(...))
services.AddScoped<ITokenService, JwtTokenService>()
services.AddScoped<IPasswordHasher, PasswordHasherService>()
services.AddScoped<ICurrentUserService, CurrentUserService>()
```

---

**Last Updated**: June 9, 2026
