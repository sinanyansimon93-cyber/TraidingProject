using System;
using System.Collections.Generic;
using System.Text;

namespace TraidingProject.DAL.DTO_s;

public class RegisterDto
{
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;

    public string? Role { get; set; }
    public string? AdminCode { get; set; }
}
public record LoginDto(string Email, string Password);
public record OpenTradeDto(string Symbol, string Type, decimal Quantity, decimal Price);
public record CloseTradeDto(decimal CurrentPrice);

public class PortfolioSummaryDto
{
    public decimal Balance { get; set; }
    public decimal TotalPnL { get; set; }
    public int OpenTradesCount { get; set; }
    public int ClosedTradesCount { get; set; }
}
public class AuthResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
    public decimal Balance { get; set; }
}
public class TradeResponseDto
{
    public int Id { get; set; }
    public string Symbol { get; set; } = string.Empty;
    public string Type { get; set; } = string.Empty;
    public decimal Quantity { get; set; }
    public decimal OpenPrice { get; set; }
    public decimal? ClosePrice { get; set; }
    public decimal? ProfitLoss { get; set; }
    public string Status { get; set; } = string.Empty;
    public DateTime OpenedAt { get; set; }
    public DateTime? ClosedAt { get; set; }
}