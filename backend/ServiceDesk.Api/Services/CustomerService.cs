using Microsoft.EntityFrameworkCore;
using ServiceDesk.Api.Data;
using ServiceDesk.Api.Dtos;
using ServiceDesk.Api.Infrastructure;
using ServiceDesk.Api.Models;

namespace ServiceDesk.Api.Services;

public interface ICustomerService
{
    Task<List<CustomerDto>> ListAsync(string? search, CancellationToken ct);
    Task<CustomerDto> GetAsync(int id, CancellationToken ct);
    Task<CustomerDto> CreateAsync(CustomerRequest request, CancellationToken ct);
    Task<CustomerDto> UpdateAsync(int id, CustomerRequest request, CancellationToken ct);
    Task DeleteAsync(int id, CancellationToken ct);
}

public class CustomerService(AppDbContext db) : ICustomerService
{
    public async Task<List<CustomerDto>> ListAsync(string? search, CancellationToken ct)
    {
        var query = db.Customers.AsNoTracking();
        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.Trim();
            // Parameterized LIKE via EF Core: no SQL injection.
            query = query.Where(c => c.Name.Contains(s) || c.Email.Contains(s) || c.CustomerCode.Contains(s));
        }
        return await query.OrderBy(c => c.Name).Select(c => ToDto(c)).ToListAsync(ct);
    }

    public async Task<CustomerDto> GetAsync(int id, CancellationToken ct)
    {
        var c = await db.Customers.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct)
                ?? throw new NotFoundException($"Customer {id} was not found.");
        return ToDto(c);
    }

    public async Task<CustomerDto> CreateAsync(CustomerRequest r, CancellationToken ct)
    {
        await EnsureEmailAvailableAsync(r.Email, null, ct);

        var customer = new Customer
        {
            CustomerCode = Guid.NewGuid().ToString("N")[..20], // temporary, replaced below
            CreatedAt = DateTime.UtcNow,
        };
        Apply(customer, r);

        // Two-step save so the code can be derived from the generated Id (CUST-0001).
        await using var tx = await db.Database.BeginTransactionAsync(ct);
        db.Customers.Add(customer);
        await db.SaveChangesAsync(ct);
        customer.CustomerCode = $"CUST-{customer.Id:D4}";
        await db.SaveChangesAsync(ct);
        await tx.CommitAsync(ct);

        return ToDto(customer);
    }

    public async Task<CustomerDto> UpdateAsync(int id, CustomerRequest r, CancellationToken ct)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(x => x.Id == id, ct)
                       ?? throw new NotFoundException($"Customer {id} was not found.");
        await EnsureEmailAvailableAsync(r.Email, id, ct);
        Apply(customer, r);
        await db.SaveChangesAsync(ct);
        return ToDto(customer);
    }

    public async Task DeleteAsync(int id, CancellationToken ct)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(x => x.Id == id, ct)
                       ?? throw new NotFoundException($"Customer {id} was not found.");
        if (await db.ServiceOrders.AnyAsync(o => o.CustomerId == id, ct))
            throw new ConflictException("This customer has service orders and cannot be deleted. Mark the customer inactive instead.");
        db.Customers.Remove(customer);
        await db.SaveChangesAsync(ct);
    }

    private async Task EnsureEmailAvailableAsync(string email, int? excludeId, CancellationToken ct)
    {
        var e = email.Trim().ToLower();
        if (await db.Customers.AnyAsync(c => c.Email.ToLower() == e && c.Id != excludeId, ct))
            throw new ConflictException("A customer with this email already exists.");
    }

    private static void Apply(Customer c, CustomerRequest r)
    {
        c.Name = r.Name.Trim();
        c.Email = r.Email.Trim();
        c.Phone = string.IsNullOrWhiteSpace(r.Phone) ? null : r.Phone.Trim();
        c.Address = string.IsNullOrWhiteSpace(r.Address) ? null : r.Address.Trim();
        c.IsActive = r.IsActive;
    }

    private static CustomerDto ToDto(Customer c) => new()
    {
        Id = c.Id, CustomerCode = c.CustomerCode, Name = c.Name, Email = c.Email,
        Phone = c.Phone, Address = c.Address, IsActive = c.IsActive, CreatedAt = c.CreatedAt,
    };
}
