# Project Roadmap

## Current Status Overview

| Phase | Name | Status | Progress | Target Date |
|-------|------|--------|----------|-------------|
| 1 | Backend Foundation | COMPLETE | 100% | May 2026 |
| 2 | Frontend Foundation | COMPLETE | 100% | June 2026 |
| 3 | Authentication UI | In Planning | 0% | Q3 2026 |
| 4 | Employee Management UI | In Planning | 0% | Q3 2026 |
| 5 | Department Management UI | In Planning | 0% | Q4 2026 |
| 6 | Advanced Features | Future | 0% | Q4 2026+ |

---

## Phase 1: Backend Foundation (COMPLETE)

**Status**: DONE | **Completion**: June 2026 | **Effort**: ~80 hours

### Overview
Establish Clean Architecture foundation, CQRS pattern, database design, and core API endpoints for authentication and CRUD operations.

### Completed Features

#### 1.1 Project Setup
- [x] Create .NET 10 solution structure
- [x] Setup 4-layer architecture (Domain, Application, Infrastructure, API)
- [x] Configure dependency injection per layer
- [x] Setup Serilog logging

#### 1.2 Database & Models
- [x] Design Entity models (User, Employee, Department, Position, RefreshToken)
- [x] Create enums (UserRole, EmployeeStatus, Gender)
- [x] Setup EF Core with PostgreSQL
- [x] Implement BaseEntity and BaseAuditableEntity
- [x] Create entity configurations (data validation, indexes, relationships)
- [x] Implement soft delete pattern
- [x] Setup AuditInterceptor for tracking changes

#### 1.3 Authentication
- [x] JWT token service (generate, validate, refresh)
- [x] Password hashing service (ASP.NET Identity)
- [x] Login command & handler
- [x] Refresh token command & handler
- [x] Create user command (admin only)
- [x] Configure JWT bearer authentication middleware
- [x] Implement role-based authorization

#### 1.4 API Layer
- [x] GlobalExceptionMiddleware for error handling
- [x] AuthController (login, refresh, create user)
- [x] CORS configuration
- [x] Scalar API documentation (dev only)

#### 1.5 Employee Management (API)
- [x] CreateEmployeeCommand + validation
- [x] UpdateEmployeeCommand + validation
- [x] DeleteEmployeeCommand
- [x] GetEmployeesQuery (with pagination, search, filters)
- [x] GetEmployeeByIdQuery
- [x] EmployeesController with role authorization

#### 1.6 Department Management (API)
- [x] CreateDepartmentCommand + validation
- [x] UpdateDepartmentCommand + validation
- [x] DeleteDepartmentCommand (with employee count check)
- [x] GetDepartmentsQuery (with search)
- [x] GetDepartmentByIdQuery
- [x] DepartmentsController with role authorization

#### 1.7 Testing Infrastructure
- [x] Setup xUnit test projects (unit + integration)
- [x] Configure test fixtures
- [x] Mock database setup

### Deliverables
- Fully functional REST API
- Swagger/Scalar documentation
- Database schema with relationships
- All endpoints tested manually

### Key Metrics
- **API Endpoints**: 9 total (3 Auth + 3 Employees + 3 Departments)
- **Database Tables**: 5 (Users, Employees, Departments, Positions, RefreshTokens)
- **Code Lines**: ~3000 (backend)

---

## Phase 2: Frontend Foundation (COMPLETE)

**Status**: DONE | **Completion**: June 2026 | **Effort**: ~60 hours

### Overview
Setup React 19 frontend with routing, HTTP client, state management, and integration with backend API.

### Completed Features

#### 2.1 Project Setup
- [x] Create React 19 + TypeScript + Vite project
- [x] Configure Tailwind CSS + shadcn/ui
- [x] Setup ESLint + Husky pre-commit hooks
- [x] Configure path aliases (@/)

#### 2.2 Routing
- [x] Setup TanStack Router (file-based)
- [x] Create root layout (__root.tsx)
- [x] Create home page (index.tsx)
- [x] Router context with QueryClient

#### 2.3 HTTP Client
- [x] Axios instance with base URL
- [x] JWT token injection interceptor
- [x] 401 auto-refresh logic with request queueing
- [x] Error handling

#### 2.4 State Management
- [x] Zustand auth store with persistence
- [x] User profile state
- [x] Auth actions (setAuth, clearAuth)
- [x] localStorage integration

#### 2.5 Query Management
- [x] TanStack Query configuration
- [x] Stale time: 5 minutes
- [x] Retry logic (skip 4xx errors)
- [x] QueryClient setup

#### 2.6 Type Safety
- [x] API DTOs (LoginRequest, LoginResponse, EmployeeDto, DepartmentDto)
- [x] PagedResult interface
- [x] TypeScript strict mode enabled

#### 2.7 UI Components
- [x] shadcn/ui Button component
- [x] Utility functions (cn for class merging)

### Deliverables
- React SPA foundation
- Working API client
- Auth store with persistence
- Responsive UI framework ready

### Key Metrics
- **Components**: 5+ basic
- **Routes**: 2+ main
- **Package Dependencies**: ~25 npm packages
- **Code Lines**: ~1500 (frontend)

---

## Phase 3: Authentication UI (PLANNED)

**Status**: PLANNED | **Target Date**: Q3 2026 (July-August) | **Estimated Effort**: ~50 hours

### Overview
Build complete authentication UI including login, profile management, password change, and session handling.

### Features to Implement

#### 3.1 Login Page
- [ ] LoginForm component with React Hook Form
- [ ] Email/username input field
- [ ] Password input field
- [ ] Remember me checkbox
- [ ] Form validation (Zod schemas)
- [ ] Error messages display
- [ ] Loading state
- [ ] "Forgot password?" link (stub)
- [ ] Responsive design (mobile-friendly)

#### 3.2 Profile Page
- [ ] User profile display
- [ ] Show current user info (username, email, role)
- [ ] Avatar display
- [ ] Edit profile button

#### 3.3 Change Password
- [ ] ChangePasswordForm
- [ ] Current password validation
- [ ] New password strength indicator
- [ ] Confirm password field
- [ ] Submit and success message

#### 3.4 Session Management
- [ ] Session timeout warning (5 min before expiry)
- [ ] Auto-logout on timeout
- [ ] "Stay logged in" button
- [ ] Logout confirmation

#### 3.5 Auth Guards
- [ ] ProtectedRoute component
- [ ] Redirect unauthenticated users to login
- [ ] Redirect authenticated users from login page
- [ ] Role-based route protection

#### 3.6 Toast Notifications
- [ ] Toast component (success, error, info)
- [ ] Display login/logout messages
- [ ] Display validation errors

### Acceptance Criteria
- Login page functional and styled
- Session timeout works correctly
- Auth state persists on refresh
- Role-based access enforced
- Error messages clear and helpful

### Dependencies
- Phase 2 completion
- Backend endpoints stable

### Deliverables
- Auth pages (Login, Profile, ChangePassword)
- Protected routes
- Toast notification system
- Session management

---

## Phase 4: Employee Management UI (PLANNED)

**Status**: PLANNED | **Target Date**: Q3 2026 (August-September) | **Estimated Effort**: ~80 hours

### Overview
Build complete employee management interface including list, create, edit, and delete operations.

### Features to Implement

#### 4.1 Employee List Page
- [ ] Data table with columns (Code, Name, Email, Department, Status, Actions)
- [ ] Pagination controls
- [ ] Search input (full-text search)
- [ ] Filter by department (dropdown)
- [ ] Filter by status (dropdown)
- [ ] Sort by column (name, hire date, etc)
- [ ] Loading skeleton
- [ ] Empty state
- [ ] Row actions (View, Edit, Delete)

#### 4.2 Employee Detail Page
- [ ] Display full employee information
- [ ] Profile picture
- [ ] Contact information
- [ ] Employment details (hire date, department, position)
- [ ] Edit button
- [ ] Delete button
- [ ] Back button

#### 4.3 Create Employee Form
- [ ] Form with all fields:
  - Employee code (required, unique)
  - First name (required)
  - Last name (required)
  - Email (required, unique)
  - Phone number
  - Date of birth (required, 16+ validation)
  - Gender (dropdown)
  - Address
  - Hire date (required, not future)
  - Department (dropdown, required)
  - Position (dropdown, optional)
- [ ] Validation with Zod + React Hook Form
- [ ] Error messages
- [ ] Cancel button
- [ ] Submit button
- [ ] Success notification

#### 4.4 Edit Employee Form
- [ ] Pre-populate form with current data
- [ ] Same fields as create form (except code)
- [ ] Conflict detection (email already used by other employee)
- [ ] Unsaved changes warning

#### 4.5 Delete Confirmation
- [ ] Modal confirmation dialog
- [ ] Display employee name
- [ ] Confirm and cancel buttons
- [ ] Permanent warning message

#### 4.6 Hooks & Queries
- [ ] useEmployeeList (get employees with filters)
- [ ] useEmployeeDetail (get single employee)
- [ ] useCreateEmployee (create mutation)
- [ ] useUpdateEmployee (update mutation)
- [ ] useDeleteEmployee (delete mutation)
- [ ] Query key factory pattern

### Acceptance Criteria
- Employee list displays correctly with pagination
- Create/edit/delete operations work end-to-end
- Form validation prevents invalid submissions
- Authorization checks enforce role restrictions
- Performance acceptable (< 2s page load)

### Dependencies
- Phase 2 completion
- Phase 3 completion (auth guards)
- Backend endpoints stable

### Deliverables
- Employee list page
- Employee detail page
- Create/edit employee forms
- Delete confirmation dialog
- Custom hooks for employee queries/mutations

---

## Phase 5: Department Management UI (PLANNED)

**Status**: PLANNED | **Target Date**: Q4 2026 (October) | **Estimated Effort**: ~40 hours

### Overview
Build department management interface including list, create, edit, and delete operations.

### Features to Implement

#### 5.1 Department List Page
- [ ] Data table with columns (Name, Code, Description, Employee Count, Actions)
- [ ] Search by name/code
- [ ] Sort capabilities
- [ ] Create department button
- [ ] Row actions (View, Edit, Delete)
- [ ] Empty state

#### 5.2 Department Detail Page
- [ ] Show department info
- [ ] List employees in department (paginated)
- [ ] Edit button
- [ ] Delete button

#### 5.3 Create Department Form
- [ ] Name field (required, unique)
- [ ] Code field (optional, unique)
- [ ] Description field
- [ ] Validation
- [ ] Success notification

#### 5.4 Edit Department Form
- [ ] Pre-populate with current data
- [ ] Same fields as create

#### 5.5 Delete Confirmation
- [ ] Check for employees
- [ ] Prevent deletion if employees exist
- [ ] Display error message

#### 5.6 Hooks & Queries
- [ ] useDepartmentList
- [ ] useDepartmentDetail
- [ ] useCreateDepartment
- [ ] useUpdateDepartment
- [ ] useDeleteDepartment

### Acceptance Criteria
- CRUD operations work correctly
- Soft delete enforced
- Employee constraint checked
- Authorization enforced (HrManager+)

### Deliverables
- Department list page
- Department detail page
- Create/edit forms
- Delete confirmation

---

## Phase 6: Advanced Features (FUTURE)

**Status**: FUTURE | **Target Date**: Q4 2026+ | **Estimated Effort**: TBD

### Planned Features

#### 6.1 Role Management
- [ ] Role list/create/edit/delete
- [ ] Permission matrix UI
- [ ] Assign roles to users

#### 6.2 Audit Logs
- [ ] Audit log viewer
- [ ] Filter by action, user, date
- [ ] Export audit trail

#### 6.3 Reporting
- [ ] Employee count by department
- [ ] New hires report
- [ ] Department headcount report
- [ ] Export to Excel/PDF

#### 6.4 Dashboard
- [ ] KPI cards (total employees, departments, etc)
- [ ] Charts (headcount trends, etc)
- [ ] Recent activity feed

#### 6.5 Notifications
- [ ] Email notifications (employee created, etc)
- [ ] In-app notifications
- [ ] Notification preferences

#### 6.6 File Management
- [ ] Avatar upload
- [ ] Document upload
- [ ] S3/cloud storage integration

#### 6.7 Performance & Optimization
- [ ] Caching strategy refinement
- [ ] Database query optimization
- [ ] Code splitting & lazy loading
- [ ] Image optimization

#### 6.8 Mobile Support
- [ ] Responsive improvements
- [ ] Touch-friendly UI
- [ ] Offline mode (PWA)

---

## Milestone Timeline

```
May 2026  ██████░░░░░░░░░░ Phase 1 Complete
June 2026 ███████████░░░░░ Phase 2 Complete
July 2026 ████████████░░░░ Phase 3 In Progress
Aug 2026  ████████████████ Phase 3 Complete
Sep 2026  ████████████████ Phase 4 In Progress
Oct 2026  ████████████████ Phase 4 & 5 Complete
Q4 2026+  ░░░░░░░░░░░░░░░░ Phase 6 Future
```

## Success Criteria

### Phase Completion Criteria
- All acceptance criteria met
- Code reviewed and approved
- Tests passing (>80% coverage)
- Documentation updated
- User testing (Phase 3+ only)

### Quality Gates
- Zero critical bugs
- Security review passed
- Performance benchmarks met
- Code follows standards

### Release Criteria
- Feature complete
- QA sign-off
- Documentation complete
- Deployment tested

## Known Issues & Blockers

| Issue | Severity | Status | Notes |
|-------|----------|--------|-------|
| DB migration testing | Low | Open | Need local test setup |
| Token refresh race conditions | Medium | Testing | Queue mechanism WIP |
| Large dataset performance | Low | Future | Address in Phase 6 optimization |

## Decisions Log

| Decision | Phase | Rationale | Status |
|----------|-------|-----------|--------|
| Use Clean Architecture | 1 | Separation of concerns, testability | APPROVED |
| Use CQRS + MediatR | 1 | Scalable, clear responsibility | APPROVED |
| Use TanStack Query | 2 | Best server state management | APPROVED |
| Skip mobile app (for now) | All | Focus on web, responsive design | APPROVED |
| Single-tenant (for now) | All | Simpler, can refactor later | APPROVED |

---

**Last Updated**: June 9, 2026
**Next Review**: August 2026
**Maintained By**: Tech Lead
