using CmsHrm.Domain.Enums;

namespace CmsHrm.Application.Features.Employees.Dtos;

public record EmployeeDetailDto(
    Guid Id, string EmployeeCode, string FirstName, string LastName, string FullName,
    string Email, string? PhoneNumber, DateTime DateOfBirth, Gender Gender,
    string? Address, string? Avatar, DateTime HireDate, EmployeeStatus Status,
    Guid DepartmentId, string DepartmentName,
    Guid? PositionId, string? PositionTitle);
