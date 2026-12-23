using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using ServiceDesk.Api.Models;

namespace ServiceDesk.Api.Data;

// Dev/demo seed: one login user plus a few customers and orders. Only runs when the users table is empty.
// The password comes from configuration (Seed:AdminPassword), never hardcoded in code.
public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db, IPasswordHasher<AppUser> hasher, IConfiguration config)
    {
        if (await db.Users.AnyAsync()) return;

        var password = config["Seed:AdminPassword"];
        if (string.IsNullOrWhiteSpace(password))
            throw new InvalidOperationException("Seed:AdminPassword is not configured; cannot create the first user.");

        var user = new AppUser { UserName = config["Seed:AdminUserName"] ?? "admin", DisplayName = "Demo Admin" };
        user.PasswordHash = hasher.HashPassword(user, password);
        db.Users.Add(user);

        if (!await db.Customers.AnyAsync() && config.GetValue("Seed:SampleData", false))
        {
            var now = DateTime.UtcNow;
            string[][] people =
            [
                ["Acme Industries", "contact@acme.example", "+1 555 0100", "12 Market St, Springfield"],
                ["Globex Corporation", "ops@globex.example", "+1 555 0101", "88 Harbor Rd, Shelbyville"],
                ["Initech Ltd", "support@initech.example", "+1 555 0102", "4 Office Park, Capital City"],
            ];
            var customers = people.Select((p, i) => new Customer
            {
                CustomerCode = $"CUST-{i + 1:D4}", Name = p[0], Email = p[1], Phone = p[2], Address = p[3],
                IsActive = true, CreatedAt = now.AddDays(-30 + i),
            }).ToList();
            db.Customers.AddRange(customers);
            await db.SaveChangesAsync();

            (int cust, string title, OrderStatus st)[] orders =
            [
                (0, "Replace air-conditioning unit", OrderStatus.Pending),
                (0, "Annual boiler inspection", OrderStatus.Completed),
                (1, "Network cabling repair", OrderStatus.InProgress),
                (2, "Install security cameras", OrderStatus.Pending),
            ];
            var list = orders.Select((o, i) => new ServiceOrder
            {
                OrderNumber = $"SO-{i + 1:D5}", CustomerId = customers[o.cust].Id, Title = o.title,
                Description = "Sample order created by the demo seed.", Status = o.st,
                CreatedAt = now.AddDays(-10 + i), UpdatedAt = now.AddDays(-10 + i),
            });
            db.ServiceOrders.AddRange(list);
        }
        await db.SaveChangesAsync();
    }
}
