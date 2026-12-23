namespace ServiceDesk.Api.Models;

// Minimal user for the POC login. No roles: any authenticated user can use the API.
public class AppUser
{
    public int Id { get; set; }
    public string UserName { get; set; } = string.Empty;
    public string DisplayName { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
}
