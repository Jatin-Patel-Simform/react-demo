using Microsoft.EntityFrameworkCore;
using ServiceDesk.Api.Data;
using ServiceDesk.Api.Dtos;
using ServiceDesk.Api.Models;

namespace ServiceDesk.Api.Services;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken ct);
}

public class DashboardService(AppDbContext db) : IDashboardService
{
    public async Task<DashboardSummaryDto> GetSummaryAsync(CancellationToken ct) => new()
    {
        TotalCustomers = await db.Customers.CountAsync(ct),
        TotalServiceOrders = await db.ServiceOrders.CountAsync(ct),
        OpenOrders = await db.ServiceOrders.CountAsync(o => o.Status != OrderStatus.Completed, ct),
        CompletedOrders = await db.ServiceOrders.CountAsync(o => o.Status == OrderStatus.Completed, ct),
    };
}
