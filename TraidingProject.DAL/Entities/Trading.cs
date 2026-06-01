using System;
using System.Collections.Generic;
using System.Text;
using System.Text.Json.Serialization;

namespace TraidingProject.DAL.Entities;

public class Trading
{
    public class Trade
    {
        public int Id { get; set; }

        public int UserId { get; set; }

        public string Symbol { get; set; } = string.Empty; // currency

        public string Type { get; set; } = string.Empty; // Buy/Sell

        public decimal Quantity { get; set; }

        public decimal OpenPrice { get; set; }

        public decimal? ClosePrice { get; set; } // null = still open

        public decimal? ProfitLoss { get; set; } // calculated on close

        public string Status { get; set; } = "Open"; // Open/Closed

        public DateTime OpenedAt { get; set; } = DateTime.UtcNow;

        public DateTime? ClosedAt { get; set; }

        [JsonIgnore]
        public User User { get; set; } = null!;
    }
}