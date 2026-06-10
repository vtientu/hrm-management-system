using CmsHrm.Application.Common.Interfaces;
using CmsHrm.Domain.Entities;
using CmsHrm.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace CmsHrm.Infrastructure.Persistence;

/// <summary>
/// Seeds initial data if the database is empty. Safe to call on every startup.
/// </summary>
public class DatabaseSeeder(AppDbContext db, IPasswordHasher passwordHasher, ILogger<DatabaseSeeder> logger)
{
    public async Task SeedAsync()
    {
        if (await db.Departments.AnyAsync()) return;

        logger.LogInformation("Seeding database...");

        var departments = SeedDepartments();
        await db.Departments.AddRangeAsync(departments);
        await db.SaveChangesAsync();

        var positions = SeedPositions(departments);
        await db.Positions.AddRangeAsync(positions);
        await db.SaveChangesAsync();

        var employees = SeedEmployees(departments, positions);
        await db.Employees.AddRangeAsync(employees);
        await db.SaveChangesAsync();

        var users = SeedUsers(employees);
        await db.Users.AddRangeAsync(users);
        await db.SaveChangesAsync();

        logger.LogInformation("Database seeded successfully.");
    }

    private static List<Department> SeedDepartments() =>
    [
        new() { Name = "Công nghệ thông tin", Code = "IT", Description = "Phát triển và vận hành hệ thống" },
        new() { Name = "Nhân sự",             Code = "HR", Description = "Quản lý nguồn nhân lực" },
        new() { Name = "Kế toán - Tài chính", Code = "ACC", Description = "Quản lý tài chính doanh nghiệp" },
        new() { Name = "Kinh doanh",          Code = "SALES", Description = "Phát triển kinh doanh và bán hàng" },
    ];

    private static List<Position> SeedPositions(List<Department> depts)
    {
        var it   = depts.First(d => d.Code == "IT");
        var hr   = depts.First(d => d.Code == "HR");
        var acc  = depts.First(d => d.Code == "ACC");
        var sale = depts.First(d => d.Code == "SALES");

        return
        [
            new() { Title = "Trưởng phòng IT",      DepartmentId = it.Id,   BaseSalary = 35_000_000 },
            new() { Title = "Lập trình viên",        DepartmentId = it.Id,   BaseSalary = 20_000_000 },
            new() { Title = "Kiểm thử phần mềm",    DepartmentId = it.Id,   BaseSalary = 15_000_000 },

            new() { Title = "Trưởng phòng Nhân sự", DepartmentId = hr.Id,   BaseSalary = 30_000_000 },
            new() { Title = "Chuyên viên Nhân sự",  DepartmentId = hr.Id,   BaseSalary = 15_000_000 },

            new() { Title = "Kế toán trưởng",       DepartmentId = acc.Id,  BaseSalary = 30_000_000 },
            new() { Title = "Kế toán viên",         DepartmentId = acc.Id,  BaseSalary = 14_000_000 },

            new() { Title = "Trưởng phòng Kinh doanh", DepartmentId = sale.Id, BaseSalary = 32_000_000 },
            new() { Title = "Nhân viên Kinh doanh",    DepartmentId = sale.Id, BaseSalary = 12_000_000 },
        ];
    }

    private static DateTime Utc(int year, int month, int day) =>
        DateTime.SpecifyKind(new DateTime(year, month, day), DateTimeKind.Utc);

    private static List<Employee> SeedEmployees(List<Department> depts, List<Position> positions)
    {
        var it   = depts.First(d => d.Code == "IT");
        var hr   = depts.First(d => d.Code == "HR");
        var acc  = depts.First(d => d.Code == "ACC");
        var sale = depts.First(d => d.Code == "SALES");

        Position Pos(string title) => positions.First(p => p.Title == title);

        return
        [
            new() { EmployeeCode = "EMP001", FirstName = "Minh",   LastName = "Nguyễn Văn", Email = "minh.nguyen@company.com",  PhoneNumber = "0901234001", DateOfBirth = Utc(1988, 3, 15),  Gender = Gender.Male,   HireDate = Utc(2020, 1, 10), DepartmentId = it.Id,   PositionId = Pos("Trưởng phòng IT").Id,      Address = "123 Nguyễn Trãi, Q1, HCM" },
            new() { EmployeeCode = "EMP002", FirstName = "Tuấn",   LastName = "Trần Anh",   Email = "tuan.tran@company.com",    PhoneNumber = "0901234002", DateOfBirth = Utc(1995, 7, 22),  Gender = Gender.Male,   HireDate = Utc(2021, 6, 1),  DepartmentId = it.Id,   PositionId = Pos("Lập trình viên").Id,       Address = "456 Lê Lợi, Q3, HCM" },
            new() { EmployeeCode = "EMP003", FirstName = "Linh",   LastName = "Phạm Thị",   Email = "linh.pham@company.com",    PhoneNumber = "0901234003", DateOfBirth = Utc(1997, 11, 5),  Gender = Gender.Female, HireDate = Utc(2022, 3, 15), DepartmentId = it.Id,   PositionId = Pos("Lập trình viên").Id,       Address = "789 Điện Biên Phủ, Q3, HCM" },
            new() { EmployeeCode = "EMP004", FirstName = "Hương",  LastName = "Lê Thị",     Email = "huong.le@company.com",     PhoneNumber = "0901234004", DateOfBirth = Utc(1990, 5, 18),  Gender = Gender.Female, HireDate = Utc(2019, 8, 20), DepartmentId = hr.Id,   PositionId = Pos("Trưởng phòng Nhân sự").Id, Address = "321 Hai Bà Trưng, Q1, HCM" },
            new() { EmployeeCode = "EMP005", FirstName = "Dũng",   LastName = "Hoàng Văn",  Email = "dung.hoang@company.com",   PhoneNumber = "0901234005", DateOfBirth = Utc(1993, 9, 30),  Gender = Gender.Male,   HireDate = Utc(2021, 1, 15), DepartmentId = hr.Id,   PositionId = Pos("Chuyên viên Nhân sự").Id,  Address = "654 Nguyễn Huệ, Q1, HCM" },
            new() { EmployeeCode = "EMP006", FirstName = "Lan",    LastName = "Võ Thị",     Email = "lan.vo@company.com",       PhoneNumber = "0901234006", DateOfBirth = Utc(1987, 2, 14),  Gender = Gender.Female, HireDate = Utc(2018, 5, 1),  DepartmentId = acc.Id,  PositionId = Pos("Kế toán trưởng").Id,       Address = "987 Lý Tự Trọng, Q1, HCM" },
            new() { EmployeeCode = "EMP007", FirstName = "Phúc",   LastName = "Đặng Quang", Email = "phuc.dang@company.com",    PhoneNumber = "0901234007", DateOfBirth = Utc(1996, 6, 25),  Gender = Gender.Male,   HireDate = Utc(2022, 9, 1),  DepartmentId = acc.Id,  PositionId = Pos("Kế toán viên").Id,         Address = "147 Cách Mạng Tháng 8, Q10, HCM" },
            new() { EmployeeCode = "EMP008", FirstName = "Khoa",   LastName = "Bùi Thanh",  Email = "khoa.bui@company.com",     PhoneNumber = "0901234008", DateOfBirth = Utc(1989, 12, 10), Gender = Gender.Male,   HireDate = Utc(2020, 4, 1),  DepartmentId = sale.Id, PositionId = Pos("Trưởng phòng Kinh doanh").Id, Address = "258 Tôn Đức Thắng, Q1, HCM" },
            new() { EmployeeCode = "EMP009", FirstName = "Mai",    LastName = "Trương Thị", Email = "mai.truong@company.com",   PhoneNumber = "0901234009", DateOfBirth = Utc(1998, 4, 8),   Gender = Gender.Female, HireDate = Utc(2023, 2, 1),  DepartmentId = sale.Id, PositionId = Pos("Nhân viên Kinh doanh").Id, Address = "369 Pasteur, Q3, HCM" },
            new() { EmployeeCode = "EMP010", FirstName = "Hải",    LastName = "Ngô Văn",    Email = "hai.ngo@company.com",      PhoneNumber = "0901234010", DateOfBirth = Utc(1994, 8, 20),  Gender = Gender.Male,   HireDate = Utc(2021, 11, 1), DepartmentId = sale.Id, PositionId = Pos("Nhân viên Kinh doanh").Id, Address = "741 Nam Kỳ Khởi Nghĩa, Q3, HCM" },
        ];
    }

    private List<User> SeedUsers(List<Employee> employees)
    {
        Employee Emp(string code) => employees.First(e => e.EmployeeCode == code);

        return
        [
            // Admin account (not linked to employee)
            new()
            {
                Username = "admin",
                Email = "admin@company.com",
                PasswordHash = passwordHasher.Hash("Admin@123"),
                Role = UserRole.Admin,
                IsActive = true,
            },
            // HR Manager
            new()
            {
                Username = "huong.le",
                Email = "huong.le@company.com",
                PasswordHash = passwordHasher.Hash("Hrm@123"),
                Role = UserRole.HrManager,
                IsActive = true,
                EmployeeId = Emp("EMP004").Id,
            },
            // Employees
            new()
            {
                Username = "minh.nguyen",
                Email = "minh.nguyen@company.com",
                PasswordHash = passwordHasher.Hash("Emp@123"),
                Role = UserRole.Employee,
                IsActive = true,
                EmployeeId = Emp("EMP001").Id,
            },
            new()
            {
                Username = "tuan.tran",
                Email = "tuan.tran@company.com",
                PasswordHash = passwordHasher.Hash("Emp@123"),
                Role = UserRole.Employee,
                IsActive = true,
                EmployeeId = Emp("EMP002").Id,
            },
            new()
            {
                Username = "linh.pham",
                Email = "linh.pham@company.com",
                PasswordHash = passwordHasher.Hash("Emp@123"),
                Role = UserRole.Employee,
                IsActive = true,
                EmployeeId = Emp("EMP003").Id,
            },
        ];
    }
}
