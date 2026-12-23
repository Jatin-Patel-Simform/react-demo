using Microsoft.EntityFrameworkCore;
using ServiceDesk.Api.Data;
using ServiceDesk.Api.Dtos;
using ServiceDesk.Api.Infrastructure;
using ServiceDesk.Api.Models;

namespace ServiceDesk.Api.Services;

public interface IServiceOrderService
{
    Task<List<ServiceOrderDto>> ListAsync(string? search, OrderStatus? status, int? customerId, CancellationToken ct);
    Task<ServiceOrderDto> GetAsync(int id, CancellationToken ct);
    Task<ServiceOrderDto> CreateAsync(CreateServiceOrderRequest request, CancellationToken ct);
    Task<ServiceOrderDto> UpdateStatusAsync(int id, OrderStatus newStatus, CancellationToken ct);
}

public class ServiceOrderService(AppDbContext db) : IServiceOrderService
{
    // Simple workflow: Pending -> InProgress -> Completed. InProgress may go back to Pending.
    // Completed is final.
    private static readonly Dictionary<OrderStatus, OrderStatus[]> AllowedTransitions = new()
    {
        [OrderStatus.Pending] = [OrderStatus.InProgress],
        [OrderStatus.InProgress] = [OrderStatus.Pending, OrderStatus.Completed],
        [OrderStatus.Completed] = [],
    };

    public async Task<List<ServiceOrderDto>> ListAsync(string? search, OrderStatus? status, int? customerId, CancellationToken ct)
    {
        var query = db.ServiceOrders.AsNoTracking().Include(o => o.Customer).AsQueryable();
        if (status is not null) query = query.Where(o => o.Status == status);
        if (customerId is not null) query = query.Where(o => o.CustomerId == customerId);
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim();
            query = query.Where(o => o.OrderNumber.Contains(s) || o.Title.Contains(s) || o.Customer.Name.Contains(s));
        }
        var orders = await query.OrderByDescending(o => o.CreatedAt).ThenByDescending(o => o.Id).ToListAsync(ct);
        return orders.Select(ToDto).ToList();
    }

    public async Task<ServiceOrderDto> GetAsync(int id, CancellationToken ct)
    {
        var o = await db.ServiceOrders.AsNoTracking().Include(x => x.Customer).FirstOrDefaultAsync(x => x.Id == id, ct)
                ?? throw new NotFoundException($"Service order {id} was not found.");
        return ToDto(o);
    }

    public async Task<ServiceOrderDto> CreateAsync(CreateServiceOrderRequest r, CancellationToken ct)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(c => c.Id == r.CustomerId, ct)
                       ?? throw new BadRequestException("The selected customer does not exist.");
        if (!customer.IsActive)
            throw new BadRequestException("Orders cannot be created for an inactive customer.");

        var now = DateTime.UtcNow;
        var order = new ServiceOrder
        {
            OrderNumber = Guid.NewGuid().ToString("N")[..20], // temporary, replaced below
            CustomerId = customer.Id,
            Title = r.Title.Trim(),
            Description = string.IsNullOrWhiteSpace(r.Description) ? null : r.Description.Trim(),
            Status = OrderStatus.Pending,
            CreatedAt = now,
            UpdatedAt = now,
        };

        await using var tx = await db.Database.BeginTransactionAsync(ct);
        db.ServiceOrders.Add(order);
        await db.SaveChangesAsync(ct);
        order.OrderNumber = $"SO-{order.Id:D5}";
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        order.Customer = customer;
        return ToDto(order);
    }

    public async Task<ServiceOrderDto> UpdateStatusAsync(int id, OrderStatus newStatus, CancellationToken ct)
    {
        var order = await db.ServiceOrders.Include(o => o.Customer).FirstOrDefaultAsync(o => o.Id == id, ct)
                    ?? throw new NotFoundException($"Service order {id} was not found.");

        if (order.Status != newStatus)
        {
            if (!AllowedTransitions[order.Status].Contains(newStatus))
                throw new ConflictException($"Cannot change status from {order.Status} to {newStatus}.");
            order.Status = newStatus;
            order.UpdatedAt = DateTime.UtcNow;
            await db.SaveChangesAsync(ct);
        }
        return ToDto(order);
    }

    private static ServiceOrderDto ToDto(ServiceOrder o) => new()
    {
        Id = o.Id, OrderNumber = o.OrderNumber, CustomerId = o.CustomerId,
        CustomerName = o.Customer.Name, CustomerCode = o.Customer.CustomerCode,
        Title = o.Title, Description = o.Description, Status = o.Status,
        CreatedAt = o.CreatedAt, UpdatedAt = o.UpdatedAt,
    };
}
