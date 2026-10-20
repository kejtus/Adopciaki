using System.Dynamic;
using Backend.Models;
using Backend.Dtos;
using Microsoft.EntityFrameworkCore;

namespace Backend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options)
        : base(options)
    {
    }

    public DbSet<Pet> Pets => Set<Pet>();
    public DbSet<Species> Species => Set<Species>();
    public DbSet<Shelters> Shelters => Set<Shelters>();
    public DbSet<Trait> Traits => Set<Trait>();
    public DbSet<PetTraits> PetTraits => Set<PetTraits>();

    protected override void OnModelCreating(ModelBuilder modelBuilder){
        modelBuilder.Entity<PetTraits>()
        .HasOne(x => x.Pet)
        .WithMany(x => x.PetTraits)
        .HasForeignKey(x => x.PetId);

        modelBuilder.Entity<PetTraits>()
        .HasOne(x => x.Trait)
        .WithMany(x => x.PetTraits)
        .HasForeignKey(x => x.TraitId);

        modelBuilder.Entity<PetTraits>()
        .HasIndex(x => new { x.PetId, x.TraitId})
        .IsUnique();
    }
}