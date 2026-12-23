namespace ServiceDesk.Api.Infrastructure;

// Business-rule exceptions. GlobalExceptionHandler maps each to an HTTP status + ProblemDetails.
public abstract class AppException(int statusCode, string title, string detail) : Exception(detail)
{
    public int StatusCode { get; } = statusCode;
    public string Title { get; } = title;
}

public class NotFoundException(string detail) : AppException(404, "Not found", detail);
public class ConflictException(string detail) : AppException(409, "Conflict", detail);
public class BadRequestException(string detail) : AppException(400, "Bad request", detail);
