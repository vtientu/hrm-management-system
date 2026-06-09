# HRM Management System

Hệ thống quản lý nhân sự toàn diện cho doanh nghiệp, bao gồm quản lý nhân viên, phòng ban, chức vụ, xác thực, và quyền hạn. Sử dụng kiến trúc Clean Architecture và CQRS pattern.

## Tổng quan nhanh

| Khía cạnh | Chi tiết |
|-----------|---------|
| **Backend** | .NET 10, ASP.NET Core, PostgreSQL, JWT, CQRS (MediatR) |
| **Frontend** | React 19, TypeScript, Vite, TanStack Query, TanStack Router |
| **Database** | PostgreSQL 15+ |
| **Architecture** | Clean Architecture, 4 layers (Domain, Application, Infrastructure, API) |
| **Auth** | JWT Bearer tokens + Refresh tokens, Role-based (Admin, HrManager, Employee) |

## Cấu trúc Repository

```
hrm-management-system/
├── cms_hrm_api/              # Backend (.NET)
│   ├── src/
│   │   ├── CmsHrm.API/       # API layer (Controllers, Middleware)
│   │   ├── CmsHrm.Application/  # Business logic (Commands, Queries, Validation)
│   │   ├── CmsHrm.Domain/       # Domain entities (User, Employee, Department)
│   │   └── CmsHrm.Infrastructure/ # Data access, Services
│   └── tests/
├── cms_hrm_web/              # Frontend (React)
│   ├── src/
│   │   ├── routes/           # TanStack Router file-based routing
│   │   ├── components/       # UI components & shared components
│   │   ├── features/         # Feature modules
│   │   ├── store/            # Zustand stores
│   │   ├── lib/              # Utilities (API client, Query client)
│   │   └── types/            # TypeScript types
│   └── public/               # Static assets
└── docs/                     # Project documentation
```

## Cài đặt & Khởi chạy

### Backend (.NET)

```bash
cd cms_hrm_api

# Restore dependencies
dotnet restore

# Apply migrations
dotnet ef database update

# Run API
dotnet run --project src/CmsHrm.API
```

API chạy tại: `http://localhost:5161`

### Frontend (React)

```bash
cd cms_hrm_web

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend chạy tại: `http://localhost:5173`

## Lệnh phát triển

### Frontend (từ `cms_hrm_web/`)
- `npm run dev` — Dev server with HMR
- `npm run build` — Production build (tsc -b && vite build)
- `npm run lint` — ESLint
- `npm run preview` — Serve production build

### Backend (từ `cms_hrm_api/`)
- `dotnet run` — Run API
- `dotnet test` — Run tests
- `dotnet ef migrations add <name>` — Create database migration
- `dotnet ef database update` — Apply migrations

## Stack công nghệ

### Backend
- **.NET 10** — Latest .NET framework
- **ASP.NET Core** — Web API framework
- **Entity Framework Core 10** — ORM with PostgreSQL
- **MediatR 12.4.1** — CQRS pattern implementation
- **FluentValidation 11** — Input validation
- **JWT Bearer** — Authentication & Authorization
- **Serilog 10** — Structured logging

### Frontend
- **React 19.2** — Latest React with strict mode
- **TypeScript ~6** — Type safety with bundler mode
- **Vite 8** — Fast build tool with HMR
- **TanStack Query 5.101** — Server state management (5min stale)
- **TanStack Router 1.170** — File-based routing
- **Zustand 5** — Lightweight state management with persistence
- **Axios 1.17** — HTTP client with token refresh interceptor
- **shadcn/ui** — Component library (Tailwind + Radix)
- **React Hook Form 7** — Form management
- **Zod 4** — Schema validation

## Các tính năng hiện tại

### Authentication
- POST `/api/auth/login` — Đăng nhập
- POST `/api/auth/refresh` — Làm mới token
- POST `/api/auth/users` — Tạo tài khoản (Admin only)

### Employee Management
- GET/POST/PUT/DELETE `/api/employees`
- Pagination, search, filter by department & status

### Department Management
- GET/POST/PUT/DELETE `/api/departments`
- Search by name or code

## Quy ước code

### Backend
- **C# naming**: PascalCase for classes/methods, camelCase for params
- **CQRS**: Separate `Commands/` (mutations) và `Queries/` (reads)
- **Validation**: Use FluentValidation validators for each Command/Query
- **DI**: Register services in `DependencyInjection.cs` per layer

### Frontend
- **Component structure**: Components < 300 lines, extract logic to custom hooks
- **Folder organization**: `components/ui`, `components/shared`, `features/{module}`
- **TypeScript**: Strict mode, use `.tsx` for React components
- **State management**: Zustand for auth, TanStack Query for server state
- **Forms**: React Hook Form + Zod validation

### Git
- **Conventional commits**: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`
- **Branch naming**: `feature/{feature-name}`, `fix/{bug-name}`
- **Pre-commit hooks**: Husky + lint-staged (frontend linting only)

## Cơ sở dữ liệu

### Entities
- **User** — Tài khoản đăng nhập (role: Admin/HrManager/Employee)
- **Employee** — Thông tin nhân viên (department, position, status)
- **Department** — Phòng ban
- **Position** — Chức vụ (quản lý mức lương)
- **RefreshToken** — Token làm mới cho phiên đăng nhập

### Enums
- `UserRole`: Admin, HrManager, Employee
- `EmployeeStatus`: Active, OnLeave, Resigned, Terminated
- `Gender`: Male, Female, Other

## Hướng dẫn đóng góp

1. Tạo branch từ `main`: `git checkout -b feature/{your-feature}`
2. Thực hiện thay đổi & commit: `git commit -m "feat: description"`
3. Đẩy branch & tạo Pull Request
4. Chờ review & approval
5. Squash merge vào `main`

## Liên hệ & hỗ trợ

Gửi issues hoặc pull requests để báo cáo bugs hoặc đề xuất tính năng.

---

**Cuối cùng cập nhật**: June 9, 2026
