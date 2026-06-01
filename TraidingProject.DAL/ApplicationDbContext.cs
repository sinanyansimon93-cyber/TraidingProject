using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Text;
using TraidingProject.DAL.Entities;
using static TraidingProject.DAL.Entities.Trading;

namespace TraidingProject.DAL;

public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    public DbSet<User> Users { get; set; }
    public DbSet<Trade> Trades { get; set; }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        builder.Entity<User>()
            .HasIndex(u => u.Email).IsUnique();

        builder.Entity<User>()
            .Property(u => u.Balance)
            .HasColumnType("decimal(18,2)");

        builder.Entity<Trade>()
            .Property(t => t.OpenPrice)
            .HasColumnType("decimal(18,4)");

        builder.Entity<Trade>()
            .Property(t => t.ClosePrice)
            .HasColumnType("decimal(18,4)");

        builder.Entity<Trade>()
            .Property(t => t.ProfitLoss)
            .HasColumnType("decimal(18,2)");
    }
}
