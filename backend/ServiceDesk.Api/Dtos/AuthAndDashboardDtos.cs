using System.ComponentModel.DataAnnotations;

namespace ServiceDesk.Api.Dtos;

public class LoginRequest
{
    [Required, StringLength(50)]
    public string UserName { get; set; } = string.Empty;

    [Required, StringLength(100)]
    public string Password { get; set; } = string.Empty;
}

public class UserDto
{
    public string UserName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
}

public class DashboardSummaryDto
{
    public int TotalCustomers { get; set; }
    public int TotalServiceOrders { get; set; }
    public int OpenOrders { get; set; }      // Pending + InProgress
    public int CompletedOrders { get; set; }
}
