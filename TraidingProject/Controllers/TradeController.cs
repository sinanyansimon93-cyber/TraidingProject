using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Services.Interfaces;
using System.Security.Claims;
using TraidingProject.DAL.DTO_s;

namespace TraidingProject.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TradeController : ControllerBase
{
    private readonly ITradeService _tradeService;
    public TradeController(ITradeService tradeService) => _tradeService = tradeService;

    private int GetUserId() =>
        int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    private static TradeResponseDto ToDto(dynamic trade) => new()
    {
        Id = trade.Id,
        Symbol = trade.Symbol,
        Type = trade.Type,
        Quantity = trade.Quantity,
        OpenPrice = trade.OpenPrice,
        ClosePrice = trade.ClosePrice,
        ProfitLoss = trade.ProfitLoss,
        Status = trade.Status,
        OpenedAt = trade.OpenedAt,
        ClosedAt = trade.ClosedAt
    };

    [HttpPost("open")]
    public async Task<IActionResult> OpenTrade(OpenTradeDto dto)
    {
        var trade = await _tradeService.OpenTrade(GetUserId(), dto);
        if (trade == null) return BadRequest("Cannot open trade. Check balance, quantity, price, and trade type.");
        return Ok(ToDto(trade));
    }

    [HttpPost("close/{tradeId}")]
    public async Task<IActionResult> CloseTrade(int tradeId, [FromBody] CloseTradeDto dto)
    {
        var trade = await _tradeService.CloseTrade(GetUserId(), tradeId, dto.CurrentPrice);
        if (trade == null) return BadRequest("Cannot close trade. It may not exist, already be closed, or the price is invalid.");
        return Ok(ToDto(trade));
    }

    [HttpGet("open")]
    public async Task<IActionResult> GetOpenTrades()
    {
        var trades = await _tradeService.GetOpenTrades(GetUserId());
        return Ok(trades.Select(ToDto));
    }

    [HttpGet("closed")]
    public async Task<IActionResult> GetClosedTrades()
    {
        var trades = await _tradeService.GetClosedTrades(GetUserId());
        return Ok(trades.Select(ToDto));
    }

    [HttpGet("portfolio")]
    public async Task<IActionResult> GetPortfolio() =>
        Ok(await _tradeService.GetPortfolioSummary(GetUserId()));
}
