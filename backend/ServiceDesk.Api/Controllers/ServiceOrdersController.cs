using Microsoft.AspNetCore.Mvc;
using ServiceDesk.Api.Dtos;
using ServiceDesk.Api.Models;
using ServiceDesk.Api.Services;

namespace ServiceDesk.Api.Controllers;

[ApiController]
[Route("api/service-orders")]
public class ServiceOrdersController(IServiceOrderService service) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<List<ServiceOrderDto>>> List(
        [FromQuery] string? search, [FromQuery] OrderStatus? status, [FromQuery] int? customerId, CancellationToken ct)
        => await service.ListAsync(search, status, customerId, ct);

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ServiceOrderDto>> Get(int id, CancellationToken ct)
        => await service.GetAsync(id, ct);

    [HttpPost]
    public async Task<ActionResult<ServiceOrderDto>> Create(CreateServiceOrderRequest request, CancellationToken ct)
    {
        var created = await service.CreateAsync(request, ct);
        return CreatedAtAction(nameof(Get), new { id = created.Id }, created);
    }

    [HttpPatch("{id:int}/status")]
    public async Task<ActionResult<ServiceOrderDto>> UpdateStatus(int id, UpdateOrderStatusRequest request, CancellationToken ct)
        => await service.UpdateStatusAsync(id, request.Status, ct);
}
