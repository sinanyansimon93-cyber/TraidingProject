using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Text;
using System.Text.Json.Serialization;
using static TraidingProject.DAL.Entities.Trading;

namespace TraidingProject.DAL.Entities;


public class User
{
    public int Id { get; set; }

    public string Username { get; set; } = string.Empty;

    public string Email { get; set; } = string.Empty;

    public string PasswordHash { get; set; } = string.Empty;

    public string Role { get; set; } = "Trader"; // Trader/Admin

    public decimal Balance { get; set; } = 10000m;

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public bool IsActive { get; set; } = true;

    [JsonIgnore]
    public ICollection<Trade> Trades { get; set; } = new List<Trade>();
}