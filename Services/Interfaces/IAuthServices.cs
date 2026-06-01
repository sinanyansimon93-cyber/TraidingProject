using System;
using System.Collections.Generic;
using System.Text;
using TraidingProject.DAL.DTO_s;

namespace Services.Interfaces;

public interface IAuthService
{
    Task<string?> Register(RegisterDto dto);
    Task<string?> Login(LoginDto dto);
}
