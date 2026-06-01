using System;
using System.Collections.Generic;
using System.Text;
using TraidingProject.DAL.DTO_s;
using static TraidingProject.DAL.Entities.Trading;

namespace Services.Interfaces;

public interface ITradeService
{
    Task<Trade?> OpenTrade(int userId, OpenTradeDto dto);
    Task<Trade?> CloseTrade(int userId, int tradeId, decimal currentPrice);
    Task<List<Trade>> GetOpenTrades(int userId);
    Task<List<Trade>> GetClosedTrades(int userId);
    Task<PortfolioSummaryDto> GetPortfolioSummary(int userId);
}
