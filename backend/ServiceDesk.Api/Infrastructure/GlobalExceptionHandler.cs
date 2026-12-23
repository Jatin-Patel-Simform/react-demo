using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace ServiceDesk.Api.Infrastructure;

// Central error handling (like an exception filter / middleware in classic ASP.NET).
// Every error leaves the API as RFC 7807 ProblemDetails so the frontend handles ONE shape.
public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        ProblemDetails problem;
        if (ex is AppException app)
        {
            problem = new ProblemDetails { Status = app.StatusCode, Title = app.Title, Detail = app.Message };
        }
        else
        {
            // Log the exception server-side; never leak internals to the client.
            logger.LogError(ex, "Unhandled exception on {Method} {Path}", ctx.Request.Method, ctx.Request.Path);
            problem = new ProblemDetails { Status = 500, Title = "Server error", Detail = "An unexpected error occurred." };
        }

        ctx.Response.StatusCode = problem.Status!.Value;
        await ctx.Response.WriteAsJsonAsync(problem, ct);
        return true;
    }
}
