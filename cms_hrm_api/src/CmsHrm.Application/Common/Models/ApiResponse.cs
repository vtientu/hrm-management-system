namespace CmsHrm.Application.Common.Models;

public record ApiResponse<T>(T Data);

public record ApiPagedResponse<T>(IEnumerable<T> Data, PaginationMeta Pagination);

public record PaginationMeta(int Page, int PageSize, int Total, int TotalPages);
