using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using TraidingProject.DAL;
using Microsoft.EntityFrameworkCore;

[ApiController]
[Route("api/[controller]")]
[Authorize(Policy = "AdminOnly")]
public class AdminController : ControllerBase
{
    private readonly ApplicationDbContext _db;

    private static readonly HashSet<string> AllowedRoles = new() { "Trader", "Admin" };

    public AdminController(ApplicationDbContext db) => _db = db;

    [HttpGet("users")]
    public async Task<IActionResult> GetAllUsers() =>
        Ok(await _db.Users.Select(u => new {
            u.Id,
            u.Username,
            u.Email,
            u.Role,
            u.Balance,
            u.IsActive,
            u.CreatedAt
        }).ToListAsync());

    [HttpGet("users/{id}/trades")]
    public async Task<IActionResult> GetUserTrades(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound("User not found.");
        return Ok(await _db.Trades.Where(t => t.UserId == id).ToListAsync());
    }

    [HttpPatch("users/{id}/deactivate")]
    public async Task<IActionResult> DeactivateUser(int id)
    {
        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.IsActive = false;
        await _db.SaveChangesAsync();
        return Ok("User deactivated.");
    }

    [HttpPatch("users/{id}/role")]
    public async Task<IActionResult> ChangeRole(int id, [FromBody] string newRole)
    {
        if (!AllowedRoles.Contains(newRole))
            return BadRequest($"Invalid role. Allowed roles: {string.Join(", ", AllowedRoles)}");

        var user = await _db.Users.FindAsync(id);
        if (user == null) return NotFound();
        user.Role = newRole;
        await _db.SaveChangesAsync();
        return Ok($"Role updated to {newRole}.");
    }
}
