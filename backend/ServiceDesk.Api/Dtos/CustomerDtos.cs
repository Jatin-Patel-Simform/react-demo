using System.ComponentModel.DataAnnotations;

namespace ServiceDesk.Api.Dtos;

public class CustomerDto
{
    public int Id { get; set; }
    public string CustomerCode { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string? Phone { get; set; }
    public string? Address { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

// Used for both create and update. CustomerCode/Id/CreatedAt are server-controlled.
public class CustomerRequest
{
    [Required, StringLength(200)]
    public string Name { get; set; } = string.Empty;

    [Required, EmailAddress, StringLength(254)]
    public string Email { get; set; } = string.Empty;

    [StringLength(30), RegularExpression(@"^[0-9+()\-\s.]*$", ErrorMessage = "Phone may only contain digits, spaces and + ( ) - .")]
    public string? Phone { get; set; }

    [StringLength(500)]
    public string? Address { get; set; }

    public bool IsActive { get; set; } = true;
}
