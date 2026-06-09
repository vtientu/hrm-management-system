# Project Overview & PDR (Product Development Requirements)

## Tầm nhìn dự án

Phát triển một **hệ thống quản lý nhân sự toàn diện (HRM)** cho doanh nghiệp vừa và nhỏ, giúp tối ưu hóa quy trình quản lý nhân viên, phòng ban, chức vụ, xác thực, và kiểm soát quyền hạn. Hệ thống được xây dựng trên nền tảng hiện đại (Clean Architecture, CQRS, React) để đảm bảo tính mở rộng, bảo trì, và hiệu suất cao.

## Đối tượng người dùng chính

1. **Quản trị viên (Admin)**
   - Toàn quyền quản lý hệ thống
   - Tạo/chỉnh sửa/xóa tài khoản người dùng
   - Quản lý vai trò và quyền hạn

2. **Quản lý nhân sự (HrManager)**
   - Quản lý thông tin nhân viên
   - Quản lý phòng ban và chức vụ
   - Tạo báo cáo nhân sự cơ bản

3. **Nhân viên (Employee)**
   - Xem thông tin cá nhân
   - Xem danh sách nhân viên công khai
   - Yêu cầu cập nhật thông tin

## Tính năng hiện tại (Phase 1-2 Complete)

### Authentication & Authorization
- [x] Đăng nhập với username/email và password
- [x] JWT access tokens (60 phút) + refresh tokens (7 ngày)
- [x] Role-based access control (Admin, HrManager, Employee)
- [x] Token refresh tự động
- [x] Logout / session management

### Employee Management
- [x] Danh sách nhân viên với pagination
- [x] Tìm kiếm nhân viên (by name, code, email)
- [x] Lọc theo phòng ban và trạng thái
- [x] Xem chi tiết nhân viên
- [x] Tạo nhân viên mới (Admin, HrManager)
- [x] Chỉnh sửa thông tin nhân viên (Admin, HrManager)
- [x] Xóa mềm nhân viên (Admin)
- [x] Quản lý avatar, ngày sinh, giới tính
- [x] Quản lý chức vụ và phòng ban

### Department Management
- [x] Danh sách phòng ban
- [x] Tìm kiếm phòng ban (by name, code)
- [x] Xem chi tiết phòng ban + số lượng nhân viên
- [x] Tạo phòng ban mới (Admin, HrManager)
- [x] Chỉnh sửa phòng ban (Admin, HrManager)
- [x] Xóa phòng ban (Admin, có kiểm tra constraint)

### Position Management
- [x] Cơ sở hạ tầng (Entities, DB configs)
- [ ] Danh sách chức vụ UI
- [ ] Tạo/chỉnh sửa/xóa chức vụ UI

### Audit & Compliance
- [x] Audit trail (CreatedAt, CreatedBy, UpdatedAt, UpdatedBy)
- [x] Soft delete cho tất cả entities
- [x] Xóa logic (cascade constraints)

## Tính năng sắp tới (Phase 3-5)

### Phase 3: Enhanced Auth UI
- [ ] Login page với form validation
- [ ] Profile page
- [ ] Change password
- [ ] Session timeout notification
- [ ] Remember device feature

### Phase 4: Employee Management UI
- [ ] Employee list page (table with filters)
- [ ] Employee detail page
- [ ] Create employee form
- [ ] Edit employee form
- [ ] Bulk import employees (CSV)
- [ ] Export employee data

### Phase 5: Department Management UI
- [ ] Department list page
- [ ] Department detail page
- [ ] Create/edit department form
- [ ] Organizational chart
- [ ] Department analytics

### Phase 6: Advanced Features
- [ ] Role management UI
- [ ] Audit logs viewer
- [ ] Employee report generator
- [ ] Dashboard with KPIs
- [ ] Email notifications
- [ ] File upload (avatars, documents)

## Yêu cầu chức năng (Functional Requirements)

### FR1: Authentication & Session Management
- User phải đăng nhập để truy cập hệ thống
- System ghi nhớ role và quyền hạn
- Access token hết hạn sau 60 phút
- Refresh token hết hạn sau 7 ngày
- Logout xóa session

### FR2: Employee Data Management
- Employee record chứa: code, name, email, phone, DOB, gender, address, avatar, hire date, department, position, status
- Tìm kiếm full-text trên name, code, email
- Lọc theo department, status
- Pagination (default 20 items/page)
- Soft delete (không xóa vật lý)

### FR3: Department Management
- Department record chứa: name (unique), code (optional), description
- Hiện số lượng nhân viên
- Không thể xóa nếu còn nhân viên
- Support search by name/code

### FR4: Role-Based Access
- **Admin**: Full access to all features
- **HrManager**: Create/edit employee, manage departments, view all data
- **Employee**: View own info + public employee directory

### FR5: Data Validation
- Email validation (unique, valid format)
- Phone number validation (Vietnamese format)
- Date of birth validation (must be 16+ years old)
- Employee code unique
- Department name unique
- Strong password requirement (min 6 chars)

### FR6: Audit Trail
- Track who created/updated each record
- Track when changes occurred
- Support audit log queries (future)

## Yêu cầu phi chức năng (Non-Functional Requirements)

### NFR1: Performance
- Page load time < 2 seconds (90th percentile)
- API response time < 500ms (avg)
- Support 10,000+ employees
- Database queries optimized with indexes

### NFR2: Security
- HTTPS in production
- Passwords hashed (PBKDF2 via ASP.NET Identity)
- JWT with HS256 signature
- CORS enabled for frontend origin only
- Input validation on all endpoints
- SQL injection prevention (EF Core parameterized queries)

### NFR3: Scalability
- Horizontal scaling support (stateless API)
- Database connection pooling
- Caching strategy (TanStack Query 5min stale)
- Async/await throughout

### NFR4: Reliability
- 99.5% uptime target (development phase)
- Graceful error handling
- Database transaction management
- Connection retry logic

### NFR5: Maintainability
- Clean Architecture (separates concerns)
- CQRS pattern (clear responsibility)
- Unit tests + integration tests
- Code documentation
- Consistent naming conventions

### NFR6: Usability
- Responsive design (mobile-friendly)
- Dark/light mode support (future)
- Keyboard navigation
- Accessible form controls
- Vietnamese localization

## Constraints & Dependencies

### Technical Constraints
- **Backend**: .NET 10 (LTS), must use EF Core + PostgreSQL
- **Frontend**: React 19, TypeScript strict mode, Vite
- **Database**: PostgreSQL 15+
- **Authentication**: JWT Bearer tokens (no session state)
- **Package versions**: Locked to specified versions (see csproj/package.json)

### Business Constraints
- Must maintain backward compatibility for API
- Single-tenant architecture (for now)
- Data retention: Soft delete, no hard purge (audit trail)
- Offline support: Not required

### External Dependencies
- PostgreSQL database (needs manual setup)
- Npm packages (via package.json)
- NuGet packages (via .csproj)
- No external APIs (yet)

## Success Metrics

### Phase 1-2 (Foundation)
- [x] Clean Architecture layers set up correctly
- [x] CQRS pattern implemented for all features
- [x] Database schema supports all core entities
- [x] API endpoints functional and tested
- [x] Frontend routing & state management working
- [x] JWT auth flow end-to-end

### Phase 3-5 (Full Feature Set)
- [ ] All CRUD operations implemented
- [ ] UI pages complete and functional
- [ ] >80% code coverage in tests
- [ ] All validation rules enforced
- [ ] Performance benchmarks met

### General
- Zero critical security vulnerabilities
- All endpoints documented
- Code follows standards
- Team can onboard in <2 hours

## Release Timeline

| Phase | Name | Target Date | Status |
|-------|------|-------------|--------|
| 1-2 | Foundation | Complete | DONE |
| 3 | Auth UI | Q3 2026 | Planned |
| 4 | Employee UI | Q3 2026 | Planned |
| 5 | Department UI | Q4 2026 | Planned |
| 6 | Advanced | Q4 2026+ | Future |

## Architecture Decisions

### Why Clean Architecture?
- Separates concerns (Domain, Application, Infrastructure, API)
- Easy to test each layer independently
- Business logic independent of framework/database
- Clear dependency flow (inward)

### Why CQRS + MediatR?
- Separates read (Query) and write (Command) models
- Scalable: can optimize each path differently
- Testable: handlers are simple and focused
- Consistent: all requests go through mediator pipeline

### Why TanStack Query + Zustand?
- TanStack Query: Best-in-class server state management
  - Auto caching, staleness, refetch
  - Smart retry logic
  - Derived state is automatic
- Zustand: Minimal, performant state for auth
  - Lightweight, no boilerplate
  - Persist plugin for localStorage
  - Dev tools support

### Why PostgreSQL?
- Mature, reliable, free
- Strong ACID compliance
- JSON support (future features)
- Excellent EF Core support via Npgsql

## Risk Management

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| Token expiry UX issues | Medium | High | Implement auto-refresh + queue requests |
| N+1 query problems | Low | High | Use `.Include()` + test query counts |
| Frontend builds slow | Low | Medium | Use Vite's esbuild + aggressive caching |
| DB migration pain | Low | High | Keep migrations simple, test locally first |
| Scope creep | High | High | Strict phase planning, MVP focus |

## Open Questions & Decisions Pending

1. **Email notifications**: Should system send emails on employee creation? (Not in Phase 1-2)
2. **File uploads**: Support avatar upload beyond URL? (Phase 6)
3. **Multi-tenancy**: Future support or single-tenant forever?
4. **Mobile app**: Native app or responsive web only?
5. **Reporting**: What reports are most critical first?

## Approval & Sign-off

- **Project Manager**: Approved
- **Tech Lead**: Approved
- **QA Lead**: Pending (once Phase 3 starts)

---

**Last Updated**: June 9, 2026
**Version**: 1.0
**Status**: ACTIVE
