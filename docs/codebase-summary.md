# Codebase Summary

## Mục đích dự án

HRM Management System là nền tảng quản lý nhân sự tổng hợp giúp các doanh nghiệp quản lý nhân viên, phòng ban, chức vụ, xác thực người dùng, và kiểm soát quyền hạn. Hệ thống được thiết kế với kiến trúc sạch (Clean Architecture) để đảm bảo tính dễ bảo trì, mở rộng, và testable.

## Trạng thái hiện tại

**Phase 1 & 2 HOÀN THÀNH**
- Backend foundation: Clean Architecture, CQRS pattern, Database setup, Auth system
- Frontend foundation: Project setup, Routing, API client integration, Auth store

## Kiến trúc tổng thể

### Backend (.NET 10)

Theo mô hình **Clean Architecture** 4 tầng:

```
┌─────────────────────────────────┐
│  CmsHrm.API (Presentation)      │
│  - Controllers, Middleware      │
└─────────────────────────────────┘
            ↓
┌─────────────────────────────────┐
│  CmsHrm.Application (Business)  │
│  - Commands, Queries, Validators│
└─────────────────────────────────┘
            ↓
┌─────────────────────────────────┐
│  CmsHrm.Domain (Core Logic)     │
│  - Entities, Enums              │
└─────────────────────────────────┘
            ↓
┌─────────────────────────────────┐
│  CmsHrm.Infrastructure (Data)   │
│  - DbContext, Services          │
└─────────────────────────────────┘
```

### Các mô-đun chính

#### 1. Domain Layer (`CmsHrm.Domain`)
- **Entities**: User, Employee, Department, Position, RefreshToken
- **Enums**: UserRole, EmployeeStatus, Gender
- **Base classes**: BaseEntity, BaseAuditableEntity

#### 2. Application Layer (`CmsHrm.Application`)
- **CQRS Pattern**:
  - Commands: CreateUser, LoginCommand, RefreshTokenCommand, CreateEmployee, UpdateEmployee, DeleteEmployee, CreateDepartment, UpdateDepartment, DeleteDepartment
  - Queries: GetEmployeesQuery, GetEmployeeByIdQuery, GetDepartmentsQuery, GetDepartmentByIdQuery
- **Validation**: FluentValidation validators cho mỗi Command/Query
- **Behaviors**: ValidationBehavior (MediatR pipeline)
- **Models**: PagedResult<T>, Result<T>

#### 3. Infrastructure Layer (`CmsHrm.Infrastructure`)
- **Database**: Entity Framework Core + PostgreSQL via Npgsql
- **Services**:
  - `JwtTokenService`: Generate/validate JWT tokens
  - `PasswordHasherService`: Hash & verify passwords (ASP.NET Identity)
  - `CurrentUserService`: Extract user info từ JWT claims
- **Configurations**: Entity type configurations cho EF Core
- **Interceptors**: AuditInterceptor (auto-set CreatedAt, UpdatedAt, CreatedBy, UpdatedBy)

#### 4. API Layer (`CmsHrm.API`)
- **Controllers**: AuthController, EmployeesController, DepartmentsController
- **Middleware**: GlobalExceptionMiddleware (validation, exception handling)
- **Authentication**: JWT Bearer with refresh token flow
- **Logging**: Serilog (console + rolling file)
- **API Docs**: Scalar (development only)

### Frontend (React 19)

```
src/
├── routes/                 # TanStack Router file-based routing
│   ├── __root.tsx        # Root layout
│   └── index.tsx         # HomePage
├── components/
│   ├── ui/               # shadcn/ui components (Button, etc.)
│   └── shared/           # Shared components
├── features/             # Feature modules (auth, employee, dept)
├── store/
│   └── auth-store.ts     # Zustand auth state with persistence
├── lib/
│   ├── api-client.ts     # Axios instance + interceptors (token refresh)
│   └── query-client.ts   # TanStack Query config (5min stale, smart retry)
├── types/
│   └── api.ts            # API DTOs (LoginRequest, EmployeeDto, etc.)
└── main.tsx              # Entry point
```

## Luồng xác thực

```
1. User login (POST /api/auth/login)
   ↓
2. Backend returns: { accessToken, refreshToken, username, role }
   ↓
3. Frontend stores tokens in Zustand (persisted to localStorage)
   ↓
4. Axios interceptor attaches Authorization: Bearer {token} to requests
   ↓
5. On 401 response:
   a. Check if already refreshing (prevent duplicate requests)
   b. POST /api/auth/refresh with refreshToken
   c. Get new accessToken, queue pending requests
   d. Retry original request with new token
   ↓
6. On refresh failure → clearAuth() + redirect to login
```

## Cơ sở dữ liệu

### Quan hệ chính

```
User (1) ──── (M) RefreshToken
  ↓
(0..1) Employee
        ↓
    (1) Department
    (0..1) Position
            ↓
        (1) Department
```

### Soft Delete Pattern
- Tất cả entities với `BaseAuditableEntity` hỗ trợ soft delete
- `IsDeleted`, `DeletedAt` fields
- EF Core query filters tự động loại bỏ deleted records

### Audit Trail
- `CreatedAt`, `CreatedBy` — Lúc tạo record
- `UpdatedAt`, `UpdatedBy` — Lúc cập nhật record
- Interceptor tự động set các giá trị này

## Kiểu dữ liệu API

### Response Pattern

**Success:**
```json
{
  "succeeded": true,
  "data": { ... }
}
```

**Error:**
```json
{
  "succeeded": false,
  "error": "Detailed error message"
}
```

**Validation Errors:**
```json
{
  "errors": ["Field1 is required", "Field2 must be valid email"]
}
```

### Paging

```json
{
  "items": [...],
  "totalCount": 100,
  "page": 1,
  "pageSize": 20,
  "totalPages": 5,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

## Các tính năng bảo mật

1. **JWT Tokens**
   - Access token: 60 phút (configurable)
   - Refresh token: 7 ngày, soft revocable

2. **Role-based Authorization**
   - Admin: Full access
   - HrManager: Manage employees & departments
   - Employee: Read-only access to own info

3. **Password Hashing**
   - ASP.NET Identity PasswordHasher (PBKDF2)

4. **CORS**
   - Configurable origins (default: localhost:5173)

5. **Validation**
   - FluentValidation + global middleware

## Stack & Dependencies

### Backend
```
.NET 10.0
├── ASP.NET Core
├── Entity Framework Core 10
├── Npgsql (PostgreSQL)
├── MediatR 12.4.1
├── FluentValidation 11
├── Serilog 10
├── System.IdentityModel.Tokens.Jwt 8.19
└── Scalar.AspNetCore 2.14 (docs)
```

### Frontend
```
React 19.2
├── TypeScript ~6
├── Vite 8
├── @tanstack/react-query 5.101
├── @tanstack/react-router 1.170
├── Zustand 5
├── Axios 1.17
├── shadcn/ui (Tailwind + Radix)
├── React Hook Form 7
├── Zod 4
└── lucide-react (icons)
```

## Quy ước & Best Practices

### Naming Convention
- **C# classes**: PascalCase (CreateUserCommand, Employee)
- **C# properties**: PascalCase (Username, IsActive)
- **C# methods**: PascalCase (GetEmployees)
- **TypeScript**: camelCase for vars/functions, PascalCase for types/interfaces
- **File names**: kebab-case for JS/TS (api-client.ts)

### CQRS Implementation
- **Commands** chỉ return `Result<T>` hoặc `Result`
- **Queries** trả `Result<T>` hoặc raw data (EmployeesQuery → PagedResult<EmployeeDto>)
- Validators đặc tả quy tắc validate input

### Form Validation (Frontend)
- React Hook Form + Zod schemas
- Real-time validation với instant feedback
- Server-side errors mapped to form fields

### State Management
- **Auth**: Zustand (persisted)
- **Server**: TanStack Query (cache invalidation)
- **UI transient**: React local state

## Các endpoints hiện tại

### Auth
- `POST /api/auth/login` — Public
- `POST /api/auth/refresh` — Public
- `POST /api/auth/users` — Authorized (Admin)

### Employees
- `GET /api/employees?page=1&pageSize=20&search=...&departmentId=...&status=...`
- `GET /api/employees/{id}`
- `POST /api/employees` — Authorized (Admin, HrManager)
- `PUT /api/employees/{id}` — Authorized (Admin, HrManager)
- `DELETE /api/employees/{id}` — Authorized (Admin)

### Departments
- `GET /api/departments?search=...`
- `GET /api/departments/{id}`
- `POST /api/departments` — Authorized (Admin, HrManager)
- `PUT /api/departments/{id}` — Authorized (Admin, HrManager)
- `DELETE /api/departments/{id}` — Authorized (Admin)

## Tiếp theo (Planned)

1. **Phase 3**: Auth UI (Login, Profile, Token refresh visual)
2. **Phase 4**: Employee Management UI (List, Create, Edit, Delete)
3. **Phase 5**: Department Management UI (List, Create, Edit, Delete)
4. **Phase 6**: Advanced features (Roles UI, Logs, Reports)

---

**Last Updated**: June 9, 2026
