using Microsoft.AspNetCore.Mvc;
using Services.Interfaces;
using TraidingProject.DAL.DTO_s;
namespace TraidingProject.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;

    [HttpPost("register")]
    public async Task<IActionResult> Register(RegisterDto dto)
    {
        var token = await _auth.Register(dto);
        if (token == null) return BadRequest("Email already in use.");
        return Ok(new { token });
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login(LoginDto dto)
    {
        var token = await _auth.Login(dto);
        if (token == null) return Unauthorized("Invalid credentials.");
        return Ok(new { token });
    }
}