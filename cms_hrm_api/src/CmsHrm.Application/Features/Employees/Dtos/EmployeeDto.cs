using CmsHrm.Domain.Enums;

namespace CmsHrm.Application.Features.Employees.Dtos;

public record EmployeeDto(
    Guid Id, string EmployeeCode, string FullName, string Email,
    string? PhoneNumber, string DepartmentName, string? PositionTitle,
    EmployeeStatus Status, DateTime HireDate);
