using Services.Interfaces;
using TraidingProject.DAL;
using TraidingProject.DAL.DTO_s;
using static TraidingProject.DAL.Entities.Trading;
using Microsoft.EntityFrameworkCore;

namespace Services.Services;

public class TradeService : ITradeService
{
    private readonly ApplicationDbContext _db;
    public TradeService(ApplicationDbContext db) => _db = db;

    public async Task<Trade?> OpenTrade(int userId, OpenTradeDto dto)
    {
        if (dto.Quantity <= 0 || dto.Price <= 0)
            return null;

        if (dto.Type != "Buy" && dto.Type != "Sell")
            return null;

        var user = await _db.Users.FindAsync(userId);
        if (user == null || !user.IsActive)
            return null;

        decimal cost = dto.Quantity * dto.Price;

        if (dto.Type == "Buy")
        {
            if (user.Balance < cost)
                return null;

            user.Balance -= cost;
        }
        else // Sell: reserve margin equal to the position cost
        {
            if (user.Balance < cost)
                return null;

            user.Balance -= cost; // held as margin until close
        }

        var trade = new Trade
        {
            UserId = userId,
            Symbol = dto.Symbol.Trim().ToUpper(),
            Type = dto.Type,
            Quantity = dto.Quantity,
            OpenPrice = dto.Price,
            Status = "Open",
            OpenedAt = DateTime.UtcNow
        };

        _db.Trades.Add(trade);
        await _db.SaveChangesAsync();

        return trade;
    }

    public async Task<Trade?> CloseTrade(int userId, int tradeId, decimal currentPrice)
    {
        if (currentPrice <= 0)
            return null;

        var trade = await _db.Trades
            .FirstOrDefaultAsync(t =>
                t.Id == tradeId &&
                t.UserId == userId &&
                t.Status == "Open");

        if (trade == null)
            return null;

        var user = await _db.Users.FindAsync(userId);
        if (user == null || !user.IsActive)
            return null;

        decimal pnl;
        decimal marginReturned = trade.Quantity * trade.OpenPrice; // originally deducted

        if (trade.Type == "Buy")
        {
            // Return current value of the position
            pnl = (currentPrice - trade.OpenPrice) * trade.Quantity;
            user.Balance += trade.Quantity * currentPrice;
        }
        else if (trade.Type == "Sell")
        {
            // Return margin + profit, or margin - loss
            pnl = (trade.OpenPrice - currentPrice) * trade.Quantity;
            user.Balance += marginReturned + pnl;
        }
        else
        {
            return null;
        }

        trade.ClosePrice = currentPrice;
        trade.ProfitLoss = pnl;
        trade.Status = "Closed";
        trade.ClosedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync();

        return trade;
    }

    public async Task<List<Trade>> GetOpenTrades(int userId) =>
        await _db.Trades.Where(t => t.UserId == userId && t.Status == "Open").ToListAsync();

    public async Task<List<Trade>> GetClosedTrades(int userId) =>
        await _db.Trades.Where(t => t.UserId == userId && t.Status == "Closed")
            .OrderByDescending(t => t.ClosedAt).ToListAsync();

    public async Task<PortfolioSummaryDto> GetPortfolioSummary(int userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null)
            return new PortfolioSummaryDto();

        var trades = await _db.Trades.Where(t => t.UserId == userId).ToListAsync();

        return new PortfolioSummaryDto
        {
            Balance = user.Balance,
            TotalPnL = trades.Where(t => t.ProfitLoss.HasValue).Sum(t => t.ProfitLoss!.Value),
            OpenTradesCount = trades.Count(t => t.Status == "Open"),
            ClosedTradesCount = trades.Count(t => t.Status == "Closed")
        };
    }
}
